using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CRM.Api.Data;
using CRM.Api.Models;
using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using CRM.Api.Services.Email;
using CRM.Api.Models.Email;

namespace CRM.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TicketsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IEmailService _emailService;

        public TicketsController(ApplicationDbContext context, IEmailService emailService)
        {
            _context = context;
            _emailService = emailService;
        }

        // GET: api/tickets
        [HttpGet]
        public async Task<IActionResult> GetTickets(
            [FromQuery] string? status = null,
            [FromQuery] string? priority = null,
            [FromQuery] string? assignedTo = null,
            [FromQuery] int? contactId = null)
        {
            var query = _context.Tickets
                .Include(t => t.Contact)
                .Include(t => t.AssignedToUser)
                .AsQueryable();

            if (!string.IsNullOrEmpty(status))
                query = query.Where(t => t.Status == status);

            if (!string.IsNullOrEmpty(priority))
                query = query.Where(t => t.Priority == priority);

            if (!string.IsNullOrEmpty(assignedTo))
            {
                if (assignedTo == "me")
                {
                    var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
                    if (int.TryParse(userIdStr, out int userId))
                    {
                        query = query.Where(t => t.AssignedToUserId == userId);
                    }
                }
                else if (int.TryParse(assignedTo, out int assignedToId))
                {
                    query = query.Where(t => t.AssignedToUserId == assignedToId);
                }
            }
            
            if (contactId.HasValue)
                query = query.Where(t => t.ContactId == contactId);

            var tickets = await query
                .OrderByDescending(t => t.CreatedAt)
                .Select(t => new
                {
                    t.Id,
                    t.Subject,
                    t.Status,
                    t.Priority,
                    t.CreatedAt,
                    t.UpdatedAt,
                    t.ContactId,
                    ContactName = t.Contact != null ? $"{t.Contact.FirstName} {t.Contact.LastName}" : null,
                    t.AssignedToUserId,
                    AssignedToName = t.AssignedToUser != null ? t.AssignedToUser.FullName : "Unassigned"
                })
                .ToListAsync();

            return Ok(tickets);
        }

        // GET: api/tickets/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetTicket(int id)
        {
            var ticket = await _context.Tickets
                .Include(t => t.Contact)
                .Include(t => t.AssignedToUser)
                .Include(t => t.Comments)
                    .ThenInclude(c => c.User)
                .FirstOrDefaultAsync(t => t.Id == id);

            if (ticket == null)
            {
                return NotFound();
            }

            return Ok(new
            {
                ticket.Id,
                ticket.Subject,
                ticket.Description,
                ticket.Status,
                ticket.Priority,
                ticket.CreatedAt,
                ticket.UpdatedAt,
                ticket.ContactId,
                ContactName = ticket.Contact != null ? $"{ticket.Contact.FirstName} {ticket.Contact.LastName}" : null,
                ticket.AssignedToUserId,
                AssignedToName = ticket.AssignedToUser != null ? ticket.AssignedToUser.FullName : null,
                Comments = ticket.Comments.OrderBy(c => c.CreatedAt).Select(c => new
                {
                    c.Id,
                    c.Body,
                    c.CreatedAt,
                    c.IsInternalNote,
                    c.UserId,
                    UserFullName = c.User?.FullName
                })
            });
        }

        // POST: api/tickets
        [HttpPost]
        public async Task<IActionResult> PostTicket([FromBody] Ticket ticket)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            ticket.CreatedAt = DateTime.UtcNow;
            
            _context.Tickets.Add(ticket);
            await _context.SaveChangesAsync();

            // Send Notifications
            try
            {
                var assignedUser = await _context.TenantUsers.FindAsync(ticket.AssignedToUserId);
                if (assignedUser != null)
                {
                    await _emailService.SendEmailAsync(
                        assignedUser.Email,
                        $"New Ticket Assigned: {ticket.Subject}",
                        $"You have been assigned a new ticket: #{ticket.Id} - {ticket.Subject}\n\nDescription: {ticket.Description}"
                    );
                }

                var contact = await _context.Contacts.FindAsync(ticket.ContactId);
                if (contact != null && !string.IsNullOrEmpty(contact.Email))
                {
                    await _emailService.SendEmailAsync(
                        contact.Email,
                        $"Ticket Created: {ticket.Subject}",
                        $"Your ticket has been created: #{ticket.Id}\n\nWe will get back to you soon."
                    );
                }
            }
            catch (Exception ex)
            {
                // Log and continue, don't fail ticket creation due to email
            }

            return CreatedAtAction(nameof(GetTicket), new { id = ticket.Id }, ticket);
        }

        // PUT: api/tickets/5
        [HttpPut("{id}")]
        public async Task<IActionResult> PutTicket(int id, [FromBody] Ticket updateDto)
        {
            var ticket = await _context.Tickets.FindAsync(id);
            if (ticket == null) return NotFound();

            var oldAssignedToId = ticket.AssignedToUserId;
            ticket.Subject = updateDto.Subject;
            ticket.Description = updateDto.Description;
            
            // Track resolution/closure time
            if (updateDto.Status == "Resolved" && ticket.Status != "Resolved")
            {
                ticket.ResolvedAt = DateTime.UtcNow;
            }
            if (updateDto.Status == "Closed" && ticket.Status != "Closed")
            {
                ticket.ClosedAt = DateTime.UtcNow;
            }
            if (updateDto.Status != "Resolved" && ticket.Status == "Resolved")
            {
                ticket.ResolvedAt = null; // Reopened
            }

            ticket.Status = updateDto.Status;
            ticket.Priority = updateDto.Priority;
            ticket.AssignedToUserId = updateDto.AssignedToUserId;
            ticket.ContactId = updateDto.ContactId;
            ticket.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            // Send notification on reassignment
            if (updateDto.AssignedToUserId != oldAssignedToId && updateDto.AssignedToUserId.HasValue)
            {
                try
                {
                    var newUser = await _context.TenantUsers.FindAsync(updateDto.AssignedToUserId);
                    if (newUser != null)
                    {
                        await _emailService.SendEmailAsync(
                            newUser.Email,
                            $"Ticket Reassigned: {ticket.Subject}",
                            $"Ticket #{ticket.Id} has been reassigned to you.\n\nSubject: {ticket.Subject}"
                        );
                    }
                }
                catch { }
            }

            return NoContent();
        }

        // POST: api/tickets/5/comments
        [HttpPost("{id}/comments")]
        public async Task<IActionResult> PostComment(int id, [FromBody] TicketComment comment)
        {
            var ticket = await _context.Tickets.FindAsync(id);
            if (ticket == null) return NotFound();

            comment.TicketId = id;
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (int.TryParse(userIdStr, out int userId))
            {
                comment.UserId = userId;
            }
            comment.CreatedAt = DateTime.UtcNow;

            _context.TicketComments.Add(comment);
            await _context.SaveChangesAsync();

            // Notify customer if it's a public reply
            if (!comment.IsInternalNote)
            {
                try
                {
                    var contact = await _context.Contacts.FindAsync(ticket.ContactId);
                    if (contact != null && !string.IsNullOrEmpty(contact.Email))
                    {
                        await _emailService.SendEmailAsync(
                            contact.Email,
                            $"New Reply on Ticket: {ticket.Subject}",
                            $"A new message was added to your ticket #{ticket.Id}:\n\n{comment.Body}"
                        );
                    }
                }
                catch { }
            }

            return Ok(comment);
        }

        // DELETE: api/tickets/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTicket(int id)
        {
            var ticket = await _context.Tickets.FindAsync(id);
            if (ticket == null) return NotFound();

            _context.Tickets.Remove(ticket);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}

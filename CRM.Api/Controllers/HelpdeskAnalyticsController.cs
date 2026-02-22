using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CRM.Api.Data;
using CRM.Api.Models;
using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;

namespace CRM.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class HelpdeskAnalyticsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public HelpdeskAnalyticsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var total = await _context.Tickets.CountAsync();
            var resolved = await _context.Tickets.CountAsync(t => t.Status == "Resolved");
            var open = await _context.Tickets.CountAsync(t => t.Status == "Open");
            var pending = await _context.Tickets.CountAsync(t => t.Status == "Pending");
            
            var ticketsWithResolution = await _context.Tickets
                .Where(t => t.ResolvedAt != null)
                .Select(t => new { t.CreatedAt, t.ResolvedAt })
                .ToListAsync();

            double avgResolutionTime = ticketsWithResolution.Any() 
                ? ticketsWithResolution.Average(t => (t.ResolvedAt!.Value - t.CreatedAt).TotalHours) 
                : 0;

            return Ok(new
            {
                TotalTickets = total,
                OpenTickets = open,
                ResolvedTickets = resolved,
                PendingTickets = pending,
                AvgResolutionTimeHours = Math.Round(avgResolutionTime, 1),
                ResolutionRate = total > 0 ? Math.Round((double)resolved / total * 100, 1) : 0
            });
        }

        [HttpGet("by-status")]
        public async Task<IActionResult> GetByStatus()
        {
            var data = await _context.Tickets
                .GroupBy(t => t.Status)
                .Select(g => new { Status = g.Key, Count = g.Count() })
                .ToListAsync();
            return Ok(data);
        }

        [HttpGet("by-priority")]
        public async Task<IActionResult> GetByPriority()
        {
            var data = await _context.Tickets
                .GroupBy(t => t.Priority)
                .Select(g => new { Priority = g.Key, Count = g.Count() })
                .ToListAsync();
            return Ok(data);
        }

        [HttpGet("by-agent")]
        public async Task<IActionResult> GetByAgent()
        {
            var data = await _context.Tickets
                .Include(t => t.AssignedToUser)
                .GroupBy(t => t.AssignedToUser != null ? t.AssignedToUser.FullName : "Unassigned")
                .Select(g => new { Agent = g.Key, Count = g.Count() })
                .ToListAsync();
            return Ok(data);
        }

        [HttpGet("resolution-trends")]
        public async Task<IActionResult> GetResolutionTrends()
        {
            var last30Days = DateTime.UtcNow.AddDays(-30);
            var queryData = await _context.Tickets
                .Where(t => t.ResolvedAt >= last30Days)
                .Select(t => t.ResolvedAt!.Value.Date)
                .ToListAsync();

            var data = queryData
                .GroupBy(d => d)
                .OrderBy(g => g.Key)
                .Select(g => new { Date = g.Key.ToString("yyyy-MM-dd"), Count = g.Count() })
                .ToList();

            return Ok(data);
        }
    }
}

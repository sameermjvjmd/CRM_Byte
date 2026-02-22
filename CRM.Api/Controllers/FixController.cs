using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using CRM.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/fix")]
    public class FixController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public FixController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("admin")]
        public async Task<IActionResult> FixAdminUser()
        {
            var oldAdmin = await _context.TenantUsers.FirstOrDefaultAsync(u => u.Email == "admin@demo.com");
            var newAdmin = await _context.TenantUsers.FirstOrDefaultAsync(u => u.Email == "admin@crm.com");

            if (newAdmin != null)
            {
                return Ok(new { message = "User admin@crm.com already exists.", user = newAdmin });
            }

            if (oldAdmin != null)
            {
                oldAdmin.Email = "admin@crm.com";
                oldAdmin.FullName = "Relavo Admin";
                oldAdmin.FirstName = "Relavo";
                await _context.SaveChangesAsync();
                return Ok(new { message = "Renamed admin@demo.com to admin@crm.com", user = oldAdmin });
            }

            return NotFound("User admin@demo.com not found.");
        }
    }
}


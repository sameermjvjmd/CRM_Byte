using CRM.Api.Data;
using CRM.Api.Models.Integrations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers
{
    [ApiController]
    [Route("api/Integrations")]
    [Authorize(Roles = "Admin")] // Only Admins can manage these settings
    public class IntegrationsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public IntegrationsController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("o365/settings")]
        public async Task<ActionResult<TenantIntegrationSettings>> GetSettings()
        {
            var settings = await _context.TenantIntegrationSettings
                .FirstOrDefaultAsync(s => s.Service == "Office365");
            
            if (settings == null)
            {
                return Ok(new TenantIntegrationSettings()); // Return default/empty
            }

            // Security: Don't return the secret to the frontend if it exists
            settings.ClientSecret = string.IsNullOrEmpty(settings.ClientSecret) ? "" : "******";
            
            return Ok(settings);
        }

        [HttpPost("o365/settings")]
        public async Task<IActionResult> SaveSettings([FromBody] TenantIntegrationSettings request)
        {
            var settings = await _context.TenantIntegrationSettings
                .FirstOrDefaultAsync(s => s.Service == "Office365");

            if (settings == null)
            {
                settings = new TenantIntegrationSettings
                {
                    Service = "Office365",
                    CreatedAt = DateTime.UtcNow
                };
                _context.TenantIntegrationSettings.Add(settings);
            }

            settings.ClientId = request.ClientId;
            settings.TenantId = request.TenantId;
            settings.EnableContactSync = request.EnableContactSync;
            settings.EnableEmailSync = request.EnableEmailSync;
            settings.EnableCalendarSync = request.EnableCalendarSync;
            settings.UpdatedAt = DateTime.UtcNow;

            // Only update secret if provided (not empty)
            if (!string.IsNullOrEmpty(request.ClientSecret) && request.ClientSecret != "******")
            {
                // In a real app, encrypt this before saving!
                settings.ClientSecret = request.ClientSecret; 
            }

            await _context.SaveChangesAsync();
            return Ok(settings);
        }
    }
}

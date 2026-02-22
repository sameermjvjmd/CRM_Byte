using CRM.Api.Services.Integrations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace CRM.Api.Controllers
{
    [ApiController]
    [Route("api/o365/mail")]
    [Authorize]
    public class O365EmailController : ControllerBase
    {
        private readonly IO365EmailService _emailSyncService;

        public O365EmailController(IO365EmailService emailSyncService)
        {
            _emailSyncService = emailSyncService;
        }

        [HttpPost("sync")]
        public async Task<IActionResult> SyncEmails()
        {
            var userId = GetCurrentUserId();
            try
            {
                var result = await _emailSyncService.PullEmailsAsync(userId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to sync emails", error = ex.Message });
            }
        }

        private int GetCurrentUserId()
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (idClaim != null && int.TryParse(idClaim.Value, out int userId))
            {
                return userId;
            }
            throw new UnauthorizedAccessException("User ID not found in token");
        }
    }
}

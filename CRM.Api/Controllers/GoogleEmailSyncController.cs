using System.Security.Claims;
using CRM.Api.Services.Integrations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CRM.Api.Controllers
{
    /// <summary>
    /// Gmail inbox sync — mirrors O365EmailSyncController.
    /// Routes: /api/google/email
    /// </summary>
    [ApiController]
    [Route("api/google/email")]
    [Authorize]
    public class GoogleEmailSyncController : ControllerBase
    {
        private readonly IGoogleEmailSyncService _emailSyncService;

        public GoogleEmailSyncController(IGoogleEmailSyncService emailSyncService)
        {
            _emailSyncService = emailSyncService;
        }

        /// <summary>POST /api/google/email/sync — pull Gmail inbox into SyncedEmails</summary>
        [HttpPost("sync")]
        public async Task<IActionResult> SyncInbox()
        {
            var userId = GetCurrentUserId();
            try
            {
                var result = await _emailSyncService.PullEmailsAsync(userId);
                return Ok(new
                {
                    pulledCount = result.PulledCount,
                    newCount    = result.NewCount,
                    linkedCount = result.LinkedCount,
                    error       = result.Error
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Gmail inbox sync failed", error = ex.Message });
            }
        }

        private int GetCurrentUserId()
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (idClaim != null && int.TryParse(idClaim.Value, out int userId))
                return userId;
            throw new UnauthorizedAccessException("User ID not found in token");
        }
    }
}

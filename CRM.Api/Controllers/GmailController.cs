using System.Security.Claims;
using CRM.Api.Services.Integrations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CRM.Api.Controllers
{
    [ApiController]
    [Route("api/auth/gmail")]
    [Authorize]
    public class GmailController : ControllerBase
    {
        private readonly IGmailService _gmailService;
        private readonly CRM.Api.Services.Email.IEmailService _emailService;

        public GmailController(IGmailService gmailService, CRM.Api.Services.Email.IEmailService emailService)
        {
            _gmailService = gmailService;
            _emailService = emailService;
        }

        /// <summary>GET /api/auth/gmail/status — returns connection status</summary>
        [HttpGet("status")]
        public async Task<IActionResult> GetStatus()
        {
            var userId = GetCurrentUserId();
            var status = await _gmailService.GetConnectionStatusAsync(userId);
            return Ok(status);
        }

        [HttpPost("test-email")]
        public async Task<IActionResult> SendTestEmail()
        {
            var userId = GetCurrentUserId();
            var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;

            if (string.IsNullOrEmpty(userEmail))
            {
                return BadRequest(new { message = "User email not found in token." });
            }

            try 
            {
                // Send a test email to the user themself
                await _emailService.SendEmailAsync(
                    userEmail, 
                    "Gmail Integration Test", 
                    $"<h3>Success!</h3><p>This is a test email sent from Nexus CRM via your connected Gmail account.</p><p>Time: {DateTime.Now}</p>", 
                    isHtml: true
                );

                return Ok(new { message = "Test email sent." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to send test email.", error = ex.Message });
            }
        }

        /// <summary>GET /api/auth/gmail/connect — returns Google OAuth URL for popup</summary>
        [HttpGet("connect")]
        public async Task<IActionResult> Connect([FromQuery] string? redirectUri)
        {
            var userId = GetCurrentUserId();
            var baseUrl = $"{Request.Scheme}://{Request.Host}";
            var defaultRedirectUrl = $"{baseUrl}/auth/gmail/callback";
            var url = await _gmailService.GetAuthorizationUrlAsync(userId, redirectUri ?? defaultRedirectUrl);
            return Ok(new { url });
        }

        /// <summary>POST /api/auth/gmail/callback — exchanges code for tokens</summary>
        [HttpPost("callback")]
        public async Task<IActionResult> Callback([FromBody] GmailCallbackRequest request)
        {
            var userId = GetCurrentUserId();
            var baseUrl = $"{Request.Scheme}://{Request.Host}";
            var defaultRedirectUrl = $"{baseUrl}/auth/gmail/callback";

            try
            {
                var integration = await _gmailService.RedeemCodeAsync(userId, request.Code, request.RedirectUri ?? defaultRedirectUrl);
                return Ok(new { message = "Successfully connected to Gmail", email = integration.Email });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to connect Gmail", error = ex.Message });
            }
        }

        /// <summary>DELETE /api/auth/gmail/disconnect — removes tokens</summary>
        [HttpDelete("disconnect")]
        public async Task<IActionResult> Disconnect()
        {
            var userId = GetCurrentUserId();
            await _gmailService.DisconnectAsync(userId);
            return Ok(new { message = "Gmail disconnected successfully" });
        }

        private int GetCurrentUserId()
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            if (idClaim != null && int.TryParse(idClaim.Value, out int userId))
                return userId;
            throw new UnauthorizedAccessException("User ID not found in token");
        }
    }

    public class GmailCallbackRequest
    {
        public string Code { get; set; } = string.Empty;
        public string? RedirectUri { get; set; }
    }
}

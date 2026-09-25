using System.Security.Claims;
using CRM.Api.Services.Integrations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CRM.Api.Controllers
{
    [ApiController]
    [Route("api/auth/o365")]
    [Authorize] // User must be logged in to CRM to connect O365
    public class O365Controller : ControllerBase
    {
        private readonly IO365Service _o365Service;
        private readonly CRM.Api.Services.Email.IEmailService _emailService;

        public O365Controller(IO365Service o365Service, CRM.Api.Services.Email.IEmailService emailService)
        {
            _o365Service = o365Service;
            _emailService = emailService;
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
                    "O365 Integration Test", 
                    $"<h3>Success!</h3><p>This is a test email sent from Nexus CRM via your connected Office 365 account.</p><p>Time: {DateTime.Now}</p>", 
                    isHtml: true
                );

                return Ok(new { message = $"Test email sent to {userEmail}" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to send test email", error = ex.Message });
            }
        }

        [HttpGet("status")]
        public async Task<IActionResult> GetStatus()
        {
            var userId = GetCurrentUserId();
            var status = await _o365Service.GetConnectionStatusAsync(userId);
            return Ok(status);
        }

        [HttpGet("connect")]
        public async Task<IActionResult> Connect([FromQuery] string? redirectUri)
        {
            var userId = GetCurrentUserId();
            var baseUrl = $"{Request.Scheme}://{Request.Host}";
            var defaultRedirectUrl = $"{baseUrl}/auth/o365/callback";
            var url = await _o365Service.GetAuthorizationUrlAsync(userId, redirectUri ?? defaultRedirectUrl);
            return Ok(new { url });
        }

        [HttpPost("callback")]
        public async Task<IActionResult> Callback([FromBody] CallbackRequest request)
        {
            var userId = GetCurrentUserId();
            var baseUrl = $"{Request.Scheme}://{Request.Host}";
            var defaultRedirectUrl = $"{baseUrl}/auth/o365/callback"; // Default for backward compatibility
            
            try 
            {
                var integration = await _o365Service.RedeemCodeAsync(userId, request.Code, request.RedirectUri ?? defaultRedirectUrl);
                return Ok(new { message = "Successfully connected to Office 365", email = integration.Email });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to connect", error = ex.Message });
            }
        }
        
        [HttpDelete("disconnect")]
        public async Task<IActionResult> Disconnect()
        {
            var userId = GetCurrentUserId();
            await _o365Service.DisconnectAsync(userId);
            return Ok(new { message = "Disconnected" });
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

    public class CallbackRequest
    {
        public string Code { get; set; } = string.Empty;
        public string? RedirectUri { get; set; }
    }
}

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

        public O365Controller(IO365Service o365Service)
        {
            _o365Service = o365Service;
        }

        [HttpGet("status")]
        public async Task<IActionResult> GetStatus()
        {
            var userId = GetCurrentUserId();
            var status = await _o365Service.GetConnectionStatusAsync(userId);
            return Ok(status);
        }

        [HttpGet("connect")]
        public async Task<IActionResult> Connect()
        {
            var userId = GetCurrentUserId();
            var url = await _o365Service.GetAuthorizationUrlAsync(userId);
            return Ok(new { url });
        }

        [HttpPost("callback")]
        public async Task<IActionResult> Callback([FromBody] CallbackRequest request)
        {
            var userId = GetCurrentUserId();
            try 
            {
                var integration = await _o365Service.RedeemCodeAsync(userId, request.Code);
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
    }
}

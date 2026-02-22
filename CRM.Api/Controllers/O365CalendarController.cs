using CRM.Api.Services.Integrations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace CRM.Api.Controllers
{
    [ApiController]
    [Route("api/o365/calendar")]
    [Authorize]
    public class O365CalendarController : ControllerBase
    {
        private readonly IO365CalendarService _calendarService;

        public O365CalendarController(IO365CalendarService calendarService)
        {
            _calendarService = calendarService;
        }

        [HttpPost("create/{activityId}")]
        public async Task<IActionResult> CreateEvent(int activityId)
        {
            var userId = GetCurrentUserId();
            try
            {
                var mapping = await _calendarService.CreateEventAsync(activityId, userId);
                return Ok(new { message = "Event created in Outlook", mapping });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to create event", error = ex.Message });
            }
        }

        [HttpPut("update/{activityId}")]
        public async Task<IActionResult> UpdateEvent(int activityId)
        {
            var userId = GetCurrentUserId();
            try
            {
                var mapping = await _calendarService.UpdateEventAsync(activityId, userId);
                return Ok(new { message = "Event updated in Outlook", mapping });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to update event", error = ex.Message });
            }
        }

        [HttpPost("sync")]
        public async Task<IActionResult> SyncAllEvents()
        {
            var userId = GetCurrentUserId();
            try
            {
                var (pulled, pushed, fail, details) = await _calendarService.SyncAllEventsAsync(userId);
                return Ok(new { 
                    message = "Calendar sync completed", 
                    pulledCount = pulled,
                    pushedCount = pushed,
                    failCount = fail,
                    errorDetails = details
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to sync calendar", error = ex.Message });
            }
        }

        [HttpDelete("{activityId}")]
        public async Task<IActionResult> DeleteEvent(int activityId)
        {
            var userId = GetCurrentUserId();
            try
            {
                await _calendarService.DeleteEventAsync(activityId, userId);
                return Ok(new { message = "Event removed from Outlook" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to delete event", error = ex.Message });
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

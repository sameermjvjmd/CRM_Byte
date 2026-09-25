using System.Security.Claims;
using CRM.Api.Services.Integrations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CRM.Api.Controllers
{
    /// <summary>
    /// Google Calendar sync — mirrors O365CalendarController.
    /// Routes: /api/google/calendar
    /// </summary>
    [ApiController]
    [Route("api/google/calendar")]
    [Authorize]
    public class GoogleCalendarController : ControllerBase
    {
        private readonly IGoogleCalendarService _calendarService;

        public GoogleCalendarController(IGoogleCalendarService calendarService)
        {
            _calendarService = calendarService;
        }

        /// <summary>POST /api/google/calendar/sync-all — 2-way sync</summary>
        [HttpPost("sync-all")]
        public async Task<IActionResult> SyncAll()
        {
            var userId = GetCurrentUserId();
            try
            {
                var (pulled, pushed, fail, details) = await _calendarService.SyncAllEventsAsync(userId);
                return Ok(new { pulled, pushed, fail, details });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Google Calendar sync failed", error = ex.Message });
            }
        }

        /// <summary>POST /api/google/calendar/push/{activityId} — push a single CRM Activity to Google</summary>
        [HttpPost("push/{activityId:int}")]
        public async Task<IActionResult> PushActivity(int activityId)
        {
            var userId = GetCurrentUserId();
            try
            {
                var mapping = await _calendarService.CreateEventAsync(activityId, userId);
                return Ok(new { message = "Activity pushed to Google Calendar", googleEventId = mapping.O365EventId });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to push activity", error = ex.Message });
            }
        }

        /// <summary>DELETE /api/google/calendar/event/{activityId} — delete from Google Calendar</summary>
        [HttpDelete("event/{activityId:int}")]
        public async Task<IActionResult> DeleteEvent(int activityId)
        {
            var userId = GetCurrentUserId();
            try
            {
                await _calendarService.DeleteEventAsync(activityId, userId);
                return Ok(new { message = "Google Calendar event deleted" });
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
                return userId;
            throw new UnauthorizedAccessException("User ID not found in token");
        }
    }
}

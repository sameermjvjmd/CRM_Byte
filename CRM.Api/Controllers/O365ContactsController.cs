using CRM.Api.Services.Integrations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace CRM.Api.Controllers
{
    [ApiController]
    [Route("api/o365/contacts")]
    [Authorize]
    public class O365ContactsController : ControllerBase
    {
        private readonly IO365ContactsService _contactsService;

        public O365ContactsController(IO365ContactsService contactsService)
        {
            _contactsService = contactsService;
        }

        [HttpPost("sync/{contactId}")]
        public async Task<IActionResult> SyncContact(int contactId)
        {
            var userId = GetCurrentUserId();
            try
            {
                var mapping = await _contactsService.SyncContactToO365Async(contactId, userId);
                return Ok(new { message = "Contact synced successfully", mapping });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to sync contact", error = ex.Message });
            }
        }

        [HttpPost("sync")]
        public async Task<IActionResult> FullSync()
        {
            var userId = GetCurrentUserId();
            try
            {
                var (pulled, pushed, fail, details) = await _contactsService.PerformTwoWaySyncAsync(userId);
                return Ok(new { 
                    message = "Two-way sync finished", 
                    pulledCount = pulled, 
                    pushedCount = pushed,
                    failCount = fail,
                    errorDetails = details
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to sync contacts", error = ex.Message });
            }
        }

        [HttpPost("sync-all")]
        public async Task<IActionResult> SyncAllContacts()
        {
            var userId = GetCurrentUserId();
            try
            {
                var (success, fail, details) = await _contactsService.SyncAllContactsAsync(userId);
                return Ok(new { 
                    message = "Bulk sync process finished", 
                    successCount = success, 
                    failCount = fail,
                    errorDetails = details
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to initiate sync", error = ex.Message });
            }
        }

        [HttpPost("pull")]
        public async Task<IActionResult> PullContacts()
        {
            var userId = GetCurrentUserId();
            try
            {
                var (created, updated, fail, details) = await _contactsService.PullContactsFromO365Async(userId);
                return Ok(new { 
                    message = "Pull process finished", 
                    createdCount = created, 
                    updatedCount = updated,
                    failCount = fail,
                    errorDetails = details
                });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to pull contacts", error = ex.Message });
            }
        }
        public async Task<IActionResult> DeleteO365Contact(int contactId)
        {
            var userId = GetCurrentUserId();
            try
            {
                await _contactsService.DeleteO365ContactAsync(contactId, userId);
                return Ok(new { message = "Contact removed from Outlook" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to delete contact", error = ex.Message });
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

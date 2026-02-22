using CRM.Api.Services.Documents;
using CRM.Api.Services.Email;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace CRM.Api.Controllers
{
    [ApiController]
    [Route("api/email")]
    [Authorize]
    public class EmailController : ControllerBase
    {
        private readonly IEmailCompositionService _compositionService;
        private readonly IWordTemplateService _wordTemplateService;

        public EmailController(
            IEmailCompositionService compositionService,
            IWordTemplateService wordTemplateService)
        {
            _compositionService = compositionService;
            _wordTemplateService = wordTemplateService;
        }

        [HttpPost("compose")]
        public async Task<IActionResult> ComposeEmail([FromBody] ComposeEmailRequest request)
        {
            var userId = GetCurrentUserId();
            try
            {
                var email = await _compositionService.ComposeEmailAsync(request, userId);
                
                // Attach Word template if specified
                if (request.WordTemplateId.HasValue && request.ContactId.HasValue)
                {
                    await _compositionService.AttachWordTemplateAsync(
                        email.Id, 
                        request.WordTemplateId.Value, 
                        request.ContactId.Value
                    );
                }

                return Ok(new { message = "Email composed successfully", emailId = email.Id });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to compose email", error = ex.Message });
            }
        }

        [HttpPost("send/{emailId}")]
        public async Task<IActionResult> SendEmail(int emailId)
        {
            var userId = GetCurrentUserId();
            try
            {
                await _compositionService.SendViaO365Async(emailId, userId);
                return Ok(new { message = "Email sent successfully" });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to send email", error = ex.Message });
            }
        }

        [HttpPost("compose-and-send")]
        public async Task<IActionResult> ComposeAndSend([FromBody] ComposeEmailRequest request)
        {
            var userId = GetCurrentUserId();
            try
            {
                var email = await _compositionService.ComposeEmailAsync(request, userId);
                
                // Attach Word template if specified
                if (request.WordTemplateId.HasValue && request.ContactId.HasValue)
                {
                    await _compositionService.AttachWordTemplateAsync(
                        email.Id, 
                        request.WordTemplateId.Value, 
                        request.ContactId.Value
                    );
                }

                // Send immediately
                await _compositionService.SendViaO365Async(email.Id, userId);

                return Ok(new { message = "Email sent successfully", emailId = email.Id });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to send email", error = ex.Message });
            }
        }

        [HttpPost("word-templates/upload")]
        public async Task<IActionResult> UploadWordTemplate([FromForm] IFormFile file, [FromForm] string name, [FromForm] string description)
        {
            var userId = GetCurrentUserId();
            try
            {
                if (file == null || file.Length == 0)
                {
                    return BadRequest(new { message = "No file uploaded" });
                }

                using var memoryStream = new MemoryStream();
                await file.CopyToAsync(memoryStream);
                var fileData = memoryStream.ToArray();

                var template = await _wordTemplateService.UploadTemplateAsync(name, description, fileData, userId);
                return Ok(new { message = "Template uploaded successfully", template });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to upload template", error = ex.Message });
            }
        }

        [HttpGet("word-templates/{templateId}/merge-fields")]
        public async Task<IActionResult> GetMergeFields(int templateId)
        {
            try
            {
                var fields = await _wordTemplateService.GetMergeFieldsAsync(templateId);
                return Ok(fields);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = "Failed to get merge fields", error = ex.Message });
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

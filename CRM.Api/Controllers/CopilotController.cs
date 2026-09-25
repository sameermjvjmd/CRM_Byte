using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using CRM.Api.Services.AI;
using System.Threading.Tasks;

namespace CRM.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class CopilotController : ControllerBase
    {
        private readonly IAiCopilotService _aiService;

        public CopilotController(IAiCopilotService aiService)
        {
            _aiService = aiService;
        }

        public class CopilotRequest
        {
            public string Prompt { get; set; } = string.Empty;
            public string ContextData { get; set; } = string.Empty;
        }

        [HttpPost("chat")]
        public async Task<IActionResult> Chat([FromBody] CopilotRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Prompt))
            {
                return BadRequest("Prompt cannot be empty.");
            }

            var response = await _aiService.ProcessQueryAsync(request.Prompt, request.ContextData);
            
            return Ok(new { response });
        }
    }
}

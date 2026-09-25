using System.Threading.Tasks;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using CRM.Api.DTOs.Reporting;
using CRM.Api.Services.AI;
using CRM.Api.Services.Reporting;

namespace CRM.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AiAnalyticsController : ControllerBase
    {
        private readonly IAiAnalyticsService _aiAnalyticsService;
        private readonly IReportBuilderService _reportService;

        public AiAnalyticsController(IAiAnalyticsService aiAnalyticsService, IReportBuilderService reportService)
        {
            _aiAnalyticsService = aiAnalyticsService;
            _reportService = reportService;
        }

        public class AiReportRequest
        {
            public string Prompt { get; set; } = string.Empty;
        }

        public class AiReportResponse
        {
            public ReportRunRequestDto Config { get; set; } = new();
            public ReportResultDto Data { get; set; } = new();
        }

        [HttpPost("generate")]
        public async Task<ActionResult<AiReportResponse>> GenerateReport([FromBody] AiReportRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Prompt))
            {
                return BadRequest("Prompt is required.");
            }

            try
            {
                var tenantIdString = User.FindFirstValue("tenantId");
                var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
                int tenantId = int.TryParse(tenantIdString, out var tid) ? tid : 1;
                int userId = int.TryParse(userIdString, out var uid) ? uid : 1;

                // 1. Ask Gemini to generate the report configuration based on natural language
                var config = await _aiAnalyticsService.GenerateReportConfigAsync(request.Prompt, tenantId);

                // 2. Execute the generated config against our actual database using existing ReportService
                var data = await _reportService.ExecuteReportAsync(config, userId);

                var response = new AiReportResponse
                {
                    Config = config,
                    Data = data
                };

                return Ok(response);
            }
            catch (System.Exception ex)
            {
                // In a production app, log the exception properly
                return StatusCode(500, new { message = ex.Message });
            }
        }
    }
}

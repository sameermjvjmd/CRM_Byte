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

        public class AiReportMeta
        {
            public string Title { get; set; } = "AI Report";
            public string Summary { get; set; } = "";
            public string ChartSuggestion { get; set; } = "table";
            public string? ChartLabelColumn { get; set; }
            public string? ChartValueColumn { get; set; }
        }

        public class AiReportResponse
        {
            public ReportRunRequestDto Config { get; set; } = new();
            public ReportResultDto Data { get; set; } = new();
            public AiReportMeta Meta { get; set; } = new();
        }

        [HttpPost("generate")]
        public async Task<ActionResult<AiReportResponse>> GenerateReport([FromBody] AiReportRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Prompt))
                return BadRequest("Prompt is required.");

            try
            {
                var tenantIdString = User.FindFirstValue("tenantId");
                var userIdString = User.FindFirstValue(ClaimTypes.NameIdentifier);
                int tenantId = int.TryParse(tenantIdString, out var tid) ? tid : 1;
                int userId = int.TryParse(userIdString, out var uid) ? uid : 1;

                // 1. Ask Gemini to generate config (with meta)
                var configBase = await _aiAnalyticsService.GenerateReportConfigAsync(request.Prompt, tenantId);

                // 2. Execute config against real database
                var data = await _reportService.ExecuteReportAsync(configBase, userId);

                // 3. Build response — extract meta from extended config if available
                var meta = new AiReportMeta();
                if (configBase is AiReportConfigDto extConfig)
                {
                    meta.Title = extConfig.Title;
                    meta.Summary = extConfig.Summary;
                    meta.ChartSuggestion = extConfig.ChartSuggestion;
                    meta.ChartLabelColumn = extConfig.ChartLabelColumn;
                    meta.ChartValueColumn = extConfig.ChartValueColumn;
                }

                return Ok(new AiReportResponse
                {
                    Config = configBase,
                    Data = data,
                    Meta = meta
                });
            }
            catch (System.Exception ex)
            {
                return StatusCode(500, new { message = ex.Message });
            }
        }
    }
}

using System.Threading.Tasks;
using CRM.Api.Services.AI;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CRM.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class AIIntelligenceController : ControllerBase
    {
        private readonly IAIDealIntelligenceService _aiIntelligenceService;

        public AIIntelligenceController(IAIDealIntelligenceService aiIntelligenceService)
        {
            _aiIntelligenceService = aiIntelligenceService;
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetDashboardData()
        {
            var data = await _aiIntelligenceService.GetDashboardDataAsync();
            return Ok(data);
        }

        [HttpGet("recommendations")]
        public async Task<IActionResult> GetRecommendations()
        {
            var recommendations = await _aiIntelligenceService.GetDealRecommendationsAsync();
            return Ok(recommendations);
        }

        [HttpGet("churn-risk")]
        public async Task<IActionResult> GetChurnRisk()
        {
            var churnRisks = await _aiIntelligenceService.GetChurnRiskAccountsAsync();
            return Ok(churnRisks);
        }
    }
}

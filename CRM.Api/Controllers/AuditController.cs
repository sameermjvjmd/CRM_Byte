using CRM.Api.Models;
using CRM.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CRM.Api.Controllers
{
    [Authorize(Roles = "Admin,Manager")]
    [ApiController]
    [Route("api/[controller]")]
    public class AuditController : ControllerBase
    {
        private readonly IAuditService _auditService;

        public AuditController(IAuditService auditService)
        {
            _auditService = auditService;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<AuditLog>>> GetLogs([FromQuery] int page = 1, [FromQuery] int pageSize = 50)
        {
            var logs = await _auditService.GetLogsAsync(page, pageSize);
            return Ok(logs);
        }

        [HttpGet("entity/{entityName}/{entityId}")]
        public async Task<ActionResult<IEnumerable<AuditLog>>> GetLogsByEntity(string entityName, string entityId)
        {
            var logs = await _auditService.GetLogsByEntityAsync(entityName, entityId);
            return Ok(logs);
        }
    }
}

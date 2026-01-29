using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using CRM.Api.Services;
using CRM.Api.Models;

namespace CRM.Api.Controllers
{
    [ApiController]
    [Route("api/audit-logs")]
    [Authorize(Roles = "Admin")] // Only admins can view audit logs
    public class AuditLogsController : ControllerBase
    {
        private readonly IAuditService _auditService;

        public AuditLogsController(IAuditService auditService)
        {
            _auditService = auditService;
        }

        // GET: api/audit-logs?page=1&pageSize=50
        [HttpGet]
        public async Task<ActionResult<IEnumerable<AuditLog>>> GetLogs([FromQuery] int page = 1, [FromQuery] int pageSize = 50)
        {
            var logs = await _auditService.GetLogsAsync(page, pageSize);
            return Ok(logs);
        }

        // GET: api/audit-logs/entity/{entityName}/{entityId}
        [HttpGet("entity/{entityName}/{entityId}")]
        public async Task<ActionResult<IEnumerable<AuditLog>>> GetEntityLogs(string entityName, string entityId)
        {
            var logs = await _auditService.GetLogsByEntityAsync(entityName, entityId);
            return Ok(logs);
        }
    }
}

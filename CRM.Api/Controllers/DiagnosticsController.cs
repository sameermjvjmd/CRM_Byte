using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using CRM.Api.Data;
using CRM.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class DiagnosticsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ITenantContext _tenantContext;
        private readonly IConfiguration _configuration;

        public DiagnosticsController(
            ApplicationDbContext context, 
            ITenantContext tenantContext,
            IConfiguration configuration)
        {
            _context = context;
            _tenantContext = tenantContext;
            _configuration = configuration;
        }

        /// <summary>
        /// Diagnostic endpoint to check tenant resolution and database connection
        /// </summary>
        [HttpGet("check")]
        public async Task<IActionResult> Check()
        {
            var host = HttpContext.Request.Host.ToString();
            var headers = HttpContext.Request.Headers
                .Where(h => h.Key.StartsWith("X-") || h.Key == "Host")
                .ToDictionary(h => h.Key, h => h.Value.ToString());

            var connString = _context.Database.GetConnectionString();
            var dbName = connString?.Split(';')
                .FirstOrDefault(s => s.Contains("Database="))?.Split('=').LastOrDefault() ?? "Unknown";

            var userCount = 0;
            var canConnect = false;
            string? errorMessage = null;
            
            try
            {
                // Test database connection
                canConnect = await _context.Database.CanConnectAsync();
                userCount = await _context.TenantUsers.CountAsync();
            }
            catch (Exception ex)
            {
                errorMessage = ex.Message;
                return Ok(new
                {
                    status = "ERROR",
                    host,
                    headers,
                    tenantContext = new
                    {
                        tenantId = _tenantContext.TenantId,
                        subdomain = _tenantContext.Subdomain,
                        companyName = _tenantContext.CompanyName
                    },
                    database = dbName,
                    connectionString = MaskConnectionString(connString),
                    canConnect,
                    error = errorMessage,
                    innerException = ex.InnerException?.Message,
                    userCount = "ERROR"
                });
            }

            return Ok(new
            {
                status = "SUCCESS",
                host,
                headers,
                tenantContext = new
                {
                    tenantId = _tenantContext.TenantId,
                    subdomain = _tenantContext.Subdomain,
                    companyName = _tenantContext.CompanyName
                },
                database = dbName,
                connectionString = MaskConnectionString(connString),
                canConnect,
                userCount,
                message = "Diagnostics successful - Database is accessible"
            });
        }

        private string MaskConnectionString(string? connString)
        {
            if (string.IsNullOrEmpty(connString)) return "NULL";
            
            // Mask password
            var parts = connString.Split(';');
            var masked = parts.Select(p =>
            {
                if (p.Contains("Password=", StringComparison.OrdinalIgnoreCase))
                    return "Password=***";
                return p;
            });
            
            return string.Join(";", masked);
        }
    }
}


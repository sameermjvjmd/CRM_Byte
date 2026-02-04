using CRM.Api.Data;
using CRM.Api.Models;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace CRM.Api.Services
{
    public interface IAuditService
    {
        Task LogActionAsync(int? userId, string action, string entity, string entityId, object changes, string? ipAddress = null);
        Task<List<AuditLog>> GetLogsAsync(int page = 1, int pageSize = 50);
        Task<List<AuditLog>> GetLogsByEntityAsync(string entityName, string entityId);
        Task<List<AuditLog>> GetUserLoginHistoryAsync(int userId, int limit = 10);
    }

    public class AuditService : IAuditService
    {
        private readonly ApplicationDbContext _context;

        public AuditService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task LogActionAsync(int? userId, string action, string entity, string entityId, object changes, string? ipAddress = null)
        {
            try
            {
                var log = new AuditLog
                {
                    UserId = userId,
                    Action = action,
                    EntityName = entity,
                    EntityId = entityId,
                    Changes = changes != null ? JsonSerializer.Serialize(changes) : null,
                    Timestamp = DateTime.UtcNow,
                    IpAddress = ipAddress
                };

                // Capture username if user is logged in
                if (userId.HasValue)
                {
                    var user = await _context.TenantUsers.FindAsync(userId);
                    if (user != null)
                    {
                        log.UserName = user.FullName;
                    }
                }

                _context.AuditLogs.Add(log);
                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                // Put a breakpoint here or log to file/console. 
                // We don't want audit logging to crash the main transaction usually.
                Console.WriteLine($"Audit Log Fail: {ex.Message}");
            }
        }

        public async Task<List<AuditLog>> GetLogsAsync(int page = 1, int pageSize = 50)
        {
            return await _context.AuditLogs
                .OrderByDescending(l => l.Timestamp)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();
        }

        public async Task<List<AuditLog>> GetLogsByEntityAsync(string entityName, string entityId)
        {
            return await _context.AuditLogs
                .Where(l => l.EntityName == entityName && l.EntityId == entityId)
                .OrderByDescending(l => l.Timestamp)
                .ToListAsync();
        }

        public async Task<List<AuditLog>> GetUserLoginHistoryAsync(int userId, int limit = 10)
        {
            return await _context.AuditLogs
                .Where(l => l.UserId == userId && l.Action == "Login")
                .OrderByDescending(l => l.Timestamp)
                .Take(limit)
                .ToListAsync();
        }
    }
}

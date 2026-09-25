using CRM.Api.Models;
using CRM.Api.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.AspNetCore.Http;
using System.Text.Json;

namespace CRM.Api.Data.Interceptors
{
    public class AuditInterceptor : SaveChangesInterceptor
    {
        private readonly IHttpContextAccessor _httpContextAccessor;

        public AuditInterceptor(IHttpContextAccessor httpContextAccessor)
        {
            _httpContextAccessor = httpContextAccessor;
        }

        public override async ValueTask<InterceptionResult<int>> SavingChangesAsync(
            DbContextEventData eventData,
            InterceptionResult<int> result,
            CancellationToken cancellationToken = default)
        {
            var dbContext = eventData.Context;
            if (dbContext == null) return await base.SavingChangesAsync(eventData, result, cancellationToken);

            var auditEntries = new List<AuditEntry>();
            var userIdStr = _httpContextAccessor.HttpContext?.User?.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
            int? userId = int.TryParse(userIdStr, out var id) ? id : null;
            var userName = _httpContextAccessor.HttpContext?.User?.Identity?.Name ?? "System";

            foreach (var entry in dbContext.ChangeTracker.Entries())
            {
                if (entry.Entity is AuditLog || entry.State == EntityState.Detached || entry.State == EntityState.Unchanged)
                    continue;

                var auditEntry = new AuditEntry(entry)
                {
                    UserId = userId,
                    UserName = userName,
                    Action = entry.State.ToString()
                };

                auditEntries.Add(auditEntry);
            }

            if (auditEntries.Count > 0)
            {
                // We must save logs *after* the main save to get generated IDs for insertions, 
                // BUT we are intercepting *before* save.
                // Strategy: 
                // 1. Get Insert entries. Save others immediately.
                // 2. Insert entries need to wait for ID.
                // Simplified: We'll serialize changes now.
                
                foreach (var auditEntry in auditEntries)
                {
                    var log = auditEntry.ToAuditLog();
                    dbContext.Add(log);
                }
            }

            return await base.SavingChangesAsync(eventData, result, cancellationToken);
        }
    }
    
    public class AuditEntry
    {
        public AuditEntry(Microsoft.EntityFrameworkCore.ChangeTracking.EntityEntry entry)
        {
            Entry = entry;
        }
        public Microsoft.EntityFrameworkCore.ChangeTracking.EntityEntry Entry { get; }
        public int? UserId { get; set; }
        public string? UserName { get; set; }
        public string Action { get; set; }
        public Dictionary<string, object> KeyValues { get; } = new Dictionary<string, object>();
        public Dictionary<string, object> OldValues { get; } = new Dictionary<string, object>();
        public Dictionary<string, object> NewValues { get; } = new Dictionary<string, object>();
        public List<Microsoft.EntityFrameworkCore.Metadata.IProperty> TemporaryProperties { get; } = new List<Microsoft.EntityFrameworkCore.Metadata.IProperty>();

        public AuditLog ToAuditLog()
        {
            var audit = new AuditLog();
            audit.UserId = UserId;
            audit.UserName = UserName;
            audit.Action = Action;
            audit.EntityName = Entry.Metadata.Name;
            audit.Timestamp = DateTime.UtcNow;
            
            // For updates/deletes, primary key is available
            foreach (var property in Entry.Properties)
            {
                 string propertyName = property.Metadata.Name;
                 if (property.Metadata.IsPrimaryKey())
                 {
                     audit.EntityId = property.CurrentValue?.ToString();
                 }
                 
                 // Skip ignored properties?
            }
            
            // Serialize
            // Simplified for prototype: Creating a simple string representation
            if (Action == "Modified")
            {
                 var changes = new Dictionary<string, object>();
                 foreach (var property in Entry.Properties)
                 {
                     if (property.IsModified)
                     {
                         changes[property.Metadata.Name] = new { Old = property.OriginalValue, New = property.CurrentValue };
                     }
                 }
                 audit.Changes = JsonSerializer.Serialize(changes);
            }
            else if (Action == "Added") 
            {
                // Can't get ID yet if it's identity
                audit.Changes = "Created Record"; // Full serialization might be heavy
            }

            return audit;
        }
    }
}

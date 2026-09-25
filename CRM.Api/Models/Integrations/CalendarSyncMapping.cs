namespace CRM.Api.Models.Integrations
{
    public class CalendarSyncMapping
    {
        public int Id { get; set; }
        public int ActivityId { get; set; }
        public int UserId { get; set; }
        public string O365EventId { get; set; } = string.Empty;
        public string? ChangeKey { get; set; }
        public string SyncDirection { get; set; } = "ToO365";
        public string Provider { get; set; } = "O365";
        public DateTime LastSyncedAt { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        
        // Navigation properties
        public Activity? Activity { get; set; }
        public Auth.TenantUser? User { get; set; }
    }
}

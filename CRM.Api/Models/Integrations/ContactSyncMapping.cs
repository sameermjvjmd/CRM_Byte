namespace CRM.Api.Models.Integrations
{
    public class ContactSyncMapping
    {
        public int Id { get; set; }
        public int ContactId { get; set; }
        public int UserId { get; set; }
        public string O365ContactId { get; set; } = string.Empty;
        public string? ChangeKey { get; set; }
        public DateTime LastSyncedAt { get; set; }
        public string SyncDirection { get; set; } = "Both"; // ToO365, FromO365, Both
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        
        // Navigation properties
        public Contact? Contact { get; set; }
        public Auth.TenantUser? User { get; set; }
    }
}

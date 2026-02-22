using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using CRM.Api.Models.Auth;

namespace CRM.Api.Models.Integrations
{
    [Table("UserIntegrations")]
    public class UserIntegration
    {
        [Key]
        public int Id { get; set; }

        public int UserId { get; set; }
        [ForeignKey("UserId")]
        public virtual TenantUser User { get; set; } = null!;

        [Required]
        [MaxLength(50)]
        public string Provider { get; set; } = "Office365";

        [MaxLength(255)]
        public string? ExternalUserId { get; set; }

        [MaxLength(255)]
        public string? Email { get; set; }

        public string? AccessToken { get; set; } // Consider encryption
        public string? RefreshToken { get; set; } // Consider encryption
        
        public DateTime TokenExpiresAt { get; set; }

        // User Configurable Preferences
        public bool SyncContacts { get; set; } = true;
        public bool SyncCalendar { get; set; } = true;
        public bool SyncEmails { get; set; } = true;

        [MaxLength(255)]
        public string? ContactFolderId { get; set; }

        // Sync Metadata
        public string? DeltaTokenContacts { get; set; }
        public DateTime? LastSyncAt { get; set; }
        
        public bool IsEnabled { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }
}

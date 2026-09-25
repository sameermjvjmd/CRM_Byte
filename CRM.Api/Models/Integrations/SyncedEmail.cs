using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using CRM.Api.Models.Auth;

namespace CRM.Api.Models.Integrations
{
    [Table("SyncedEmails")]
    public class SyncedEmail
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(255)]
        public string O365MessageId { get; set; } = string.Empty;

        [MaxLength(50)]
        public string? Provider { get; set; } // Office365, Google, etc.

        [MaxLength(500)]
        public string Subject { get; set; } = string.Empty;

        public string Body { get; set; } = string.Empty;

        public DateTime SentAt { get; set; }

        [MaxLength(255)]
        public string FromAddress { get; set; } = string.Empty;

        public string ToAddresses { get; set; } = string.Empty; // Semicolon separated recipients

        // CRM Linking
        public int? ContactId { get; set; }
        [ForeignKey("ContactId")]
        public virtual Contact? Contact { get; set; }

        public int UserId { get; set; }
        [ForeignKey("UserId")]
        public virtual TenantUser User { get; set; } = null!;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}

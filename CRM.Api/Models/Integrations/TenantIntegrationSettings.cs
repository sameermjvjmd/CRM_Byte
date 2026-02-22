using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CRM.Api.Models.Integrations
{
    [Table("TenantIntegrationSettings")]
    public class TenantIntegrationSettings
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(50)]
        public string Service { get; set; } = "Office365";

        [MaxLength(255)]
        public string? ClientId { get; set; } // Admin enters this

        [MaxLength(4000)] // Increased for encryption
        public string? ClientSecret { get; set; } // Encrypted

        [MaxLength(255)]
        public string? TenantId { get; set; } = "common";

        public bool EnableContactSync { get; set; } = true;
        public bool EnableEmailSync { get; set; } = true;
        public bool EnableCalendarSync { get; set; } = true;

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }
}

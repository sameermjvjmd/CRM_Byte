using System.ComponentModel.DataAnnotations;

namespace CRM.Api.Models
{
    public class User
    {
        public int Id { get; set; }
        
        [Required]
        public string Username { get; set; } = string.Empty;
        
        [Required]
        public string FullName { get; set; } = string.Empty;
        
        [Required]
        public string Email { get; set; } = string.Empty;
        
        public string Role { get; set; } = "User"; // Admin, Manager, User
        
        public bool IsActive { get; set; } = true;
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        
        public DateTime? LastLogin { get; set; }

        // 2FA Properties
        // public bool TwoFactorEnabled { get; set; } = false;
        // public string? TwoFactorSecret { get; set; }
        // public string? RecoveryCodes { get; set; } // Stored as JSON array
    }
}

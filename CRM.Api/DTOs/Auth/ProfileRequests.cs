using System.ComponentModel.DataAnnotations;

namespace CRM.Api.DTOs.Auth
{
    public class UpdateProfileRequest
    {
        [Required]
        [StringLength(100)]
        public string FullName { get; set; } = string.Empty;

        [StringLength(100)]
        public string? JobTitle { get; set; }

        [Phone]
        public string? Phone { get; set; }
    }


}

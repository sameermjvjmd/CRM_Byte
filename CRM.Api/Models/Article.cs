using System;
using System.ComponentModel.DataAnnotations;
using CRM.Api.Models.Auth;

namespace CRM.Api.Models
{
    public class Article
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(200)]
        public string Title { get; set; } = string.Empty;

        public string Content { get; set; } = string.Empty; // HTML Content

        [MaxLength(100)]
        public string Category { get; set; } = "General";

        [MaxLength(200)]
        public string? Tags { get; set; } // Comma separated

        public bool IsPublished { get; set; } = false;

        public int? AuthorId { get; set; }
        public TenantUser? Author { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
    }
}

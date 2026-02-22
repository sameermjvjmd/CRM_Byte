using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace CRM.Api.Models
{
    public class CustomEntity
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } // Internal name (e.g., "company_vehicles")

        [Required]
        [MaxLength(100)]
        public string DisplayName { get; set; } // UI name (e.g., "Company Vehicles")

        [MaxLength(500)]
        public string Description { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public int CreatedBy { get; set; }

        // Navigation property for fields
        public ICollection<CustomTableField> Fields { get; set; }
        public ICollection<CustomTableRecord> Records { get; set; }
    }
}

using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CRM.Api.Models
{
    public class CustomTableField
    {
        public int Id { get; set; }

        public int CustomEntityId { get; set; }
        [ForeignKey("CustomEntityId")]
        [System.Text.Json.Serialization.JsonIgnore]
        [Microsoft.AspNetCore.Mvc.ModelBinding.Validation.ValidateNever]
        public CustomEntity? CustomEntity { get; set; }

        [Required]
        [MaxLength(100)]
        public string Name { get; set; } // Internal name (e.g., "license_plate")

        [Required]
        [MaxLength(100)]
        public string DisplayName { get; set; } // UI Label (e.g., "License Plate")

        public string DataType { get; set; } // "Text", "Number", "Date", "Select", "MultiSelect"

        public bool IsRequired { get; set; }
        public string DefaultValue { get; set; }
        
        // For Select/MultiSelect types, store options as JSON or comma-separated
        public string Options { get; set; }

        public int DisplayOrder { get; set; }
    }
}

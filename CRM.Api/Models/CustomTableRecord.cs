using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace CRM.Api.Models
{
    public class CustomTableRecord
    {
        public int Id { get; set; }

        public int CustomEntityId { get; set; }
        [ForeignKey("CustomEntityId")]
        [System.Text.Json.Serialization.JsonIgnore]
        [Microsoft.AspNetCore.Mvc.ModelBinding.Validation.ValidateNever]
        public CustomEntity? CustomEntity { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public int CreatedBy { get; set; }

        public DateTime? UpdatedAt { get; set; }
        public int? UpdatedBy { get; set; }

        // Stores field values as a JSON string: { "field_name": "value", "price": 100 }
        public string DataJson { get; set; }
    }
}

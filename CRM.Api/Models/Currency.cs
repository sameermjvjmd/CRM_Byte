using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;
using CRM.Api.Models.Tenant;

namespace CRM.Api.Models
{
    public class Currency
    {
        [Key]
        public int Id { get; set; }

        public int TenantId { get; set; }

        [Required]
        [MaxLength(10)]
        public string Code { get; set; } = string.Empty;

        [Required]
        [MaxLength(10)]
        public string Symbol { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string FullName { get; set; } = string.Empty;

        public int DecimalPlaces { get; set; } = 2;

        [Column(TypeName = "decimal(18,6)")]
        public decimal ExchangeRate { get; set; } = 1.0m;

        [MaxLength(50)]
        public string SubunitType { get; set; } = "Cents";

        public bool IsBaseCurrency { get; set; } = false;

        public bool IsActive { get; set; } = true;

        [JsonIgnore]
        [NotMapped]
        public TenantInfo? Tenant { get; set; }
    }
}

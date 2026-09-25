using System.ComponentModel.DataAnnotations;

namespace CRM.Api.DTOs
{
    public class CurrencyDto
    {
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

        public decimal ExchangeRate { get; set; } = 1.0m;

        [MaxLength(50)]
        public string SubunitType { get; set; } = "Cents";

        public bool IsBaseCurrency { get; set; } = false;

        public bool IsActive { get; set; } = true;
    }

    public class CreateCurrencyDto
    {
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

        public decimal ExchangeRate { get; set; } = 1.0m;

        [MaxLength(50)]
        public string SubunitType { get; set; } = "Cents";

        public bool IsBaseCurrency { get; set; } = false;

        public bool IsActive { get; set; } = true;
    }

    public class UpdateCurrencyDto : CreateCurrencyDto
    {
    }
}

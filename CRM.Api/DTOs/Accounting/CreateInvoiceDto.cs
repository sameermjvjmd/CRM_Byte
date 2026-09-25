using System.ComponentModel.DataAnnotations;

namespace CRM.Api.DTOs.Accounting
{
    public class CreateInvoiceDto
    {
        [Required]
        public string InvoiceNumber { get; set; } = string.Empty;

        [Required]
        public decimal Amount { get; set; }

        public DateTime DueDate { get; set; }

        public int? ContactId { get; set; }
        
        // Optional: linking to a company if B2B
        public int? CompanyId { get; set; }
    }
}

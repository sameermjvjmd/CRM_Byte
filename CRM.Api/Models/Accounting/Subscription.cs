using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CRM.Api.Models.Accounting
{
    public class Subscription
    {
        public int Id { get; set; }

        public int? ContactId { get; set; }
        public Contact? Contact { get; set; }

        public int? CompanyId { get; set; }
        public Company? Company { get; set; }

        public int ProductId { get; set; }
        public Product? Product { get; set; }

        [Required]
        [Column(TypeName = "decimal(18,2)")]
        public decimal Price { get; set; }

        [Required]
        [StringLength(50)]
        public string BillingFrequency { get; set; } = BillingFrequencies.Monthly;

        public DateTime StartDate { get; set; } = DateTime.UtcNow;
        public DateTime? EndDate { get; set; }
        
        public DateTime NextBillingDate { get; set; }
        
        [Required]
        [StringLength(20)]
        public string Status { get; set; } = "Active"; // Active, Overdue, Cancelled, Expired

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? LastModifiedAt { get; set; }
    }

    public static class SubscriptionStatus
    {
        public const string Active = "Active";
        public const string Overdue = "Overdue";
        public const string Cancelled = "Cancelled";
        public const string Expired = "Expired";
    }
}

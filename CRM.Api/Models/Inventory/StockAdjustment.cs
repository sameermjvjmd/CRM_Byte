using System.ComponentModel.DataAnnotations;

namespace CRM.Api.Models.Inventory
{
    public class StockAdjustment
    {
        public int Id { get; set; }

        public int ProductId { get; set; }
        public Product? Product { get; set; }

        public int WarehouseId { get; set; }
        public Warehouse? Warehouse { get; set; }

        [Required]
        [StringLength(50)]
        public string AdjustmentType { get; set; } = "Add"; // Add, Subtract, Set

        public int Quantity { get; set; }

        [StringLength(1000)]
        public string? Reason { get; set; }

        public DateTime AdjustmentDate { get; set; } = DateTime.UtcNow;

        public int? PerformedByUserId { get; set; }
    }
}

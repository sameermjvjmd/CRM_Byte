using CRM.Api.Models.Inventory;
using CRM.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CRM.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class InventoryController : ControllerBase
    {
        private readonly IInventoryService _inventoryService;
        private readonly ITenantContext _tenantContext;

        public InventoryController(IInventoryService inventoryService, ITenantContext tenantContext)
        {
            _inventoryService = inventoryService;
            _tenantContext = tenantContext;
        }

        // --- Warehouses ---
        [HttpGet("warehouses")]
        public async Task<ActionResult<IEnumerable<Warehouse>>> GetWarehouses()
        {
            var items = await _inventoryService.GetWarehousesAsync(_tenantContext.TenantId ?? 0);
            return Ok(items);
        }

        [HttpGet("warehouses/{id}")]
        public async Task<ActionResult<Warehouse>> GetWarehouse(int id)
        {
            var item = await _inventoryService.GetWarehouseAsync(id, _tenantContext.TenantId ?? 0);
            if (item == null) return NotFound();
            return Ok(item);
        }

        [HttpPost("warehouses")]
        public async Task<ActionResult<Warehouse>> CreateWarehouse([FromBody] Warehouse dto)
        {
            var item = await _inventoryService.CreateWarehouseAsync(dto, _tenantContext.TenantId ?? 0);
            return CreatedAtAction(nameof(GetWarehouse), new { id = item.Id }, item);
        }

        [HttpPut("warehouses/{id}")]
        public async Task<IActionResult> UpdateWarehouse(int id, [FromBody] Warehouse dto)
        {
            var item = await _inventoryService.UpdateWarehouseAsync(id, dto, _tenantContext.TenantId ?? 0);
            if (item == null) return NotFound();
            return NoContent();
        }

        // --- Purchase Orders ---
        [HttpGet("purchase-orders")]
        public async Task<ActionResult<IEnumerable<PurchaseOrder>>> GetPurchaseOrders()
        {
            var items = await _inventoryService.GetPurchaseOrdersAsync(_tenantContext.TenantId ?? 0);
            return Ok(items);
        }

        [HttpGet("purchase-orders/{id}")]
        public async Task<ActionResult<PurchaseOrder>> GetPurchaseOrder(int id)
        {
            var item = await _inventoryService.GetPurchaseOrderAsync(id, _tenantContext.TenantId ?? 0);
            if (item == null) return NotFound();
            return Ok(item);
        }

        [HttpPost("purchase-orders")]
        public async Task<ActionResult<PurchaseOrder>> CreatePurchaseOrder([FromBody] PurchaseOrder dto)
        {
            var item = await _inventoryService.CreatePurchaseOrderAsync(dto, _tenantContext.TenantId ?? 0);
            return CreatedAtAction(nameof(GetPurchaseOrder), new { id = item.Id }, item);
        }

        [HttpPut("purchase-orders/{id}")]
        public async Task<IActionResult> UpdatePurchaseOrder(int id, [FromBody] PurchaseOrder dto)
        {
            var item = await _inventoryService.UpdatePurchaseOrderAsync(id, dto, _tenantContext.TenantId ?? 0);
            if (item == null) return NotFound();
            return NoContent();
        }

        [HttpPost("purchase-orders/{id}/receive")]
        public async Task<IActionResult> ReceivePurchaseOrder(int id)
        {
            var success = await _inventoryService.ReceivePurchaseOrderAsync(id, _tenantContext.TenantId ?? 0);
            if (!success) return BadRequest(new { Message = "Failed to receive Purchase Order. Ensure it exists and is not already received." });
            return Ok(new { Message = "Purchase Order successfully received. Inventory updated." });
        }

        // --- Stock Adjustments ---
        [HttpGet("stock-adjustments")]
        public async Task<ActionResult<IEnumerable<StockAdjustment>>> GetStockAdjustments()
        {
            var items = await _inventoryService.GetStockAdjustmentsAsync(_tenantContext.TenantId ?? 0);
            return Ok(items);
        }

        [HttpPost("stock-adjustments")]
        public async Task<ActionResult<StockAdjustment>> CreateStockAdjustment([FromBody] StockAdjustment dto)
        {
            var userIdStr = User.FindFirst("id")?.Value;
            if (int.TryParse(userIdStr, out int userId))
            {
                dto.PerformedByUserId = userId;
            }

            var item = await _inventoryService.ApplyStockAdjustmentAsync(dto, _tenantContext.TenantId ?? 0);
            return Ok(item);
        }

        // --- Product Stock Levels ---
        [HttpGet("products/{productId}/stock")]
        public async Task<ActionResult<IEnumerable<ProductWarehouseStock>>> GetProductStock(int productId)
        {
            var items = await _inventoryService.GetProductStockLevelsAsync(productId, _tenantContext.TenantId ?? 0);
            return Ok(items);
        }
    }
}

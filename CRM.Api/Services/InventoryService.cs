using CRM.Api.Data;
using CRM.Api.Models.Inventory;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Services
{
    public interface IInventoryService
    {
        // Warehouse Management
        Task<List<Warehouse>> GetWarehousesAsync(int tenantId);
        Task<Warehouse?> GetWarehouseAsync(int id, int tenantId);
        Task<Warehouse> CreateWarehouseAsync(Warehouse warehouse, int tenantId);
        Task<Warehouse?> UpdateWarehouseAsync(int id, Warehouse warehouse, int tenantId);

        // Purchase Orders
        Task<List<PurchaseOrder>> GetPurchaseOrdersAsync(int tenantId);
        Task<PurchaseOrder?> GetPurchaseOrderAsync(int id, int tenantId);
        Task<PurchaseOrder> CreatePurchaseOrderAsync(PurchaseOrder po, int tenantId);
        Task<PurchaseOrder?> UpdatePurchaseOrderAsync(int id, PurchaseOrder po, int tenantId);
        Task<bool> ReceivePurchaseOrderAsync(int id, int tenantId);

        // Stock Adjustments
        Task<List<StockAdjustment>> GetStockAdjustmentsAsync(int tenantId);
        Task<StockAdjustment> ApplyStockAdjustmentAsync(StockAdjustment adjustment, int tenantId);

        // Stock Tracking
        Task<List<ProductWarehouseStock>> GetProductStockLevelsAsync(int productId, int tenantId);
    }

    public class InventoryService : IInventoryService
    {
        private readonly ApplicationDbContext _context;

        public InventoryService(ApplicationDbContext context)
        {
            _context = context;
        }

        // --- Warehouses ---
        public async Task<List<Warehouse>> GetWarehousesAsync(int tenantId)
        {
            return await _context.Warehouses
                .OrderBy(w => w.Name)
                .ToListAsync();
        }

        public async Task<Warehouse?> GetWarehouseAsync(int id, int tenantId)
        {
            return await _context.Warehouses
                .FirstOrDefaultAsync(w => w.Id == id);
        }

        public async Task<Warehouse> CreateWarehouseAsync(Warehouse warehouse, int tenantId)
        {
            warehouse.CreatedAt = DateTime.UtcNow;
            _context.Warehouses.Add(warehouse);
            await _context.SaveChangesAsync();
            return warehouse;
        }

        public async Task<Warehouse?> UpdateWarehouseAsync(int id, Warehouse warehouse, int tenantId)
        {
            var existing = await _context.Warehouses.FindAsync(id);
            if (existing == null) return null;

            existing.Name = warehouse.Name;
            existing.Location = warehouse.Location;
            existing.IsActive = warehouse.IsActive;
            existing.LastModifiedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return existing;
        }

        // --- Purchase Orders ---
        public async Task<List<PurchaseOrder>> GetPurchaseOrdersAsync(int tenantId)
        {
            return await _context.PurchaseOrders
                .Include(p => p.Warehouse)
                .Include(p => p.Items)
                    .ThenInclude(i => i.Product)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();
        }

        public async Task<PurchaseOrder?> GetPurchaseOrderAsync(int id, int tenantId)
        {
            return await _context.PurchaseOrders
                .Include(p => p.Warehouse)
                .Include(p => p.Items)
                    .ThenInclude(i => i.Product)
                .FirstOrDefaultAsync(p => p.Id == id);
        }

        public async Task<PurchaseOrder> CreatePurchaseOrderAsync(PurchaseOrder po, int tenantId)
        {
            po.CreatedAt = DateTime.UtcNow;
            if (string.IsNullOrEmpty(po.OrderNumber))
            {
                var count = await _context.PurchaseOrders.CountAsync();
                po.OrderNumber = $"PO-{DateTime.UtcNow:yyyyMMdd}-{count + 1:D4}";
            }
            
            _context.PurchaseOrders.Add(po);
            await _context.SaveChangesAsync();
            return po;
        }

        public async Task<PurchaseOrder?> UpdatePurchaseOrderAsync(int id, PurchaseOrder po, int tenantId)
        {
            var existing = await _context.PurchaseOrders
                .Include(p => p.Items)
                .FirstOrDefaultAsync(p => p.Id == id);
            
            if (existing == null) return null;

            existing.SupplierName = po.SupplierName;
            existing.WarehouseId = po.WarehouseId;
            existing.Status = po.Status;
            existing.ExpectedDeliveryDate = po.ExpectedDeliveryDate;
            existing.TotalAmount = po.TotalAmount;
            existing.Currency = po.Currency;
            existing.Notes = po.Notes;
            existing.LastModifiedAt = DateTime.UtcNow;

            // Simple item update logic (replace all)
            _context.PurchaseOrderItems.RemoveRange(existing.Items);
            foreach(var item in po.Items)
            {
                item.Id = 0; // reset
                existing.Items.Add(item);
            }

            await _context.SaveChangesAsync();
            return existing;
        }

        public async Task<bool> ReceivePurchaseOrderAsync(int id, int tenantId)
        {
            var po = await _context.PurchaseOrders
                .Include(p => p.Items)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (po == null || po.Status == "Received") return false;

            po.Status = "Received";
            po.LastModifiedAt = DateTime.UtcNow;

            // Increment Stock per item
            foreach (var item in po.Items)
            {
                item.ReceivedQuantity = item.Quantity; // Assuming full receipt
                await UpdateProductWarehouseStockAsync(item.ProductId, po.WarehouseId, item.Quantity, "Add");
            }

            await _context.SaveChangesAsync();
            return true;
        }

        // --- Stock Adjustments ---
        public async Task<List<StockAdjustment>> GetStockAdjustmentsAsync(int tenantId)
        {
            return await _context.StockAdjustments
                .Include(s => s.Product)
                .Include(s => s.Warehouse)
                .OrderByDescending(s => s.AdjustmentDate)
                .ToListAsync();
        }

        public async Task<StockAdjustment> ApplyStockAdjustmentAsync(StockAdjustment adjustment, int tenantId)
        {
            adjustment.AdjustmentDate = DateTime.UtcNow;
            _context.StockAdjustments.Add(adjustment);

            await UpdateProductWarehouseStockAsync(adjustment.ProductId, adjustment.WarehouseId, adjustment.Quantity, adjustment.AdjustmentType);
            
            await _context.SaveChangesAsync();
            return adjustment;
        }

        // --- Core Internal Logic ---
        private async Task UpdateProductWarehouseStockAsync(int productId, int warehouseId, int quantity, string type)
        {
            var stockRecord = await _context.ProductWarehouseStocks
                .FirstOrDefaultAsync(s => s.ProductId == productId && s.WarehouseId == warehouseId);

            if (stockRecord == null)
            {
                stockRecord = new ProductWarehouseStock
                {
                    ProductId = productId,
                    WarehouseId = warehouseId,
                    Quantity = 0
                };
                _context.ProductWarehouseStocks.Add(stockRecord);
            }

            if (type == "Add")
            {
                stockRecord.Quantity += quantity;
            }
            else if (type == "Subtract")
            {
                stockRecord.Quantity -= quantity;
            }
            else if (type == "Set")
            {
                stockRecord.Quantity = quantity;
            }

            // Also strictly maintain the total StockQuantity on the primary Product table for legacy dependencies
            var product = await _context.Products.FindAsync(productId);
            if (product != null)
            {
                int totalStock = await _context.ProductWarehouseStocks
                    .Where(s => s.ProductId == productId)
                    .SumAsync(s => s.Quantity);
                
                // For a new record pending save, we must manually account for it in this transient calculation
                if (stockRecord.Id == 0) totalStock += stockRecord.Quantity; 

                product.StockQuantity = totalStock;
                product.TrackInventory = true;
            }
        }

        public async Task<List<ProductWarehouseStock>> GetProductStockLevelsAsync(int productId, int tenantId)
        {
            return await _context.ProductWarehouseStocks
                .Include(s => s.Warehouse)
                .Where(s => s.ProductId == productId)
                .ToListAsync();
        }
    }
}

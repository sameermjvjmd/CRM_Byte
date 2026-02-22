import api from './api';

export interface Warehouse {
    id: number;
    name: string;
    location?: string;
    isActive: boolean;
    createdAt?: string;
    lastModifiedAt?: string;
}

export interface PurchaseOrderItem {
    id: number;
    productId: number;
    quantity: number;
    receivedQuantity: number;
    unitCost: number;
    product?: any;
}

export interface PurchaseOrder {
    id: number;
    orderNumber: string;
    supplierName: string;
    warehouseId: number;
    warehouse?: Warehouse;
    status: string;
    orderDate: string;
    expectedDeliveryDate?: string;
    totalAmount: number;
    currency: string;
    notes?: string;
    items: PurchaseOrderItem[];
}

export interface StockAdjustment {
    id: number;
    productId: number;
    warehouseId: number;
    adjustmentType: string;
    quantity: number;
    reason?: string;
    adjustmentDate: string;
    performedByUserId?: number;
    product?: any;
    warehouse?: Warehouse;
}

export interface ProductWarehouseStock {
    id: number;
    productId: number;
    warehouseId: number;
    quantity: number;
    reorderPoint: number;
    warehouse?: Warehouse;
}

export const inventoryApi = {
    // Warehouses
    getWarehouses: async () => {
        const response = await api.get<Warehouse[]>('/inventory/warehouses');
        return response.data;
    },
    createWarehouse: async (data: Partial<Warehouse>) => {
        const response = await api.post<Warehouse>('/inventory/warehouses', data);
        return response.data;
    },
    updateWarehouse: async (id: number, data: Partial<Warehouse>) => {
        const response = await api.put(`/inventory/warehouses/${id}`, data);
        return response.data;
    },

    // Purchase Orders
    getPurchaseOrders: async () => {
        const response = await api.get<PurchaseOrder[]>('/inventory/purchase-orders');
        return response.data;
    },
    createPurchaseOrder: async (data: Partial<PurchaseOrder>) => {
        const response = await api.post<PurchaseOrder>('/inventory/purchase-orders', data);
        return response.data;
    },
    updatePurchaseOrder: async (id: number, data: Partial<PurchaseOrder>) => {
        const response = await api.put(`/inventory/purchase-orders/${id}`, data);
        return response.data;
    },
    receivePurchaseOrder: async (id: number) => {
        const response = await api.post(`/inventory/purchase-orders/${id}/receive`);
        return response.data;
    },

    // Stock Adjustments
    getStockAdjustments: async () => {
        const response = await api.get<StockAdjustment[]>('/inventory/stock-adjustments');
        return response.data;
    },
    createStockAdjustment: async (data: Partial<StockAdjustment>) => {
        const response = await api.post<StockAdjustment>('/inventory/stock-adjustments', data);
        return response.data;
    },

    // Product Stock
    getProductStock: async (productId: number) => {
        const response = await api.get<ProductWarehouseStock[]>(`/inventory/products/${productId}/stock`);
        return response.data;
    }
};

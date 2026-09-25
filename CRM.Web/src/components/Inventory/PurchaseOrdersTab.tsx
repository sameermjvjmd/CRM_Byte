import React, { useState, useEffect } from 'react';
import { inventoryApi, type PurchaseOrder, type Warehouse } from '../../api/inventoryApi';
import api from '../../api/api';
import { Truck, Plus, Save, X, CheckCircle, PackageSearch } from 'lucide-react';
import { formatCurrency, getCurrencySymbol, getPreferredCurrency } from '../../utils/formatters';
import toast from 'react-hot-toast';

const PurchaseOrdersTab = () => {
    const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);

    // Form State
    const [supplierName, setSupplierName] = useState('');
    const [warehouseId, setWarehouseId] = useState<number>(0);
    const [items, setItems] = useState<Array<{ productId: number, quantity: number, unitCost: number }>>([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [poData, whData, prodResponse] = await Promise.all([
                inventoryApi.getPurchaseOrders(),
                inventoryApi.getWarehouses(),
                api.get('/products')
            ]);
            setPurchaseOrders(poData);
            setWarehouses(whData);
            setProducts(prodResponse.data);
        } catch (error) {
            toast.error('Failed to load purchase orders');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!supplierName || !warehouseId || items.length === 0) {
            return toast.error('Please provide a supplier, warehouse, and at least one item');
        }

        const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unitCost), 0);

        try {
            await inventoryApi.createPurchaseOrder({
                supplierName,
                warehouseId,
                status: 'Sent',
                currency: getPreferredCurrency(),
                totalAmount,
                items: items as any[]
            });
            toast.success('Purchase Order created successfully');
            setIsCreating(false);
            setSupplierName('');
            setWarehouseId(0);
            setItems([]);
            fetchData();
        } catch (error) {
            toast.error('Failed to create purchase order');
        }
    };

    const handleReceive = async (poId: number) => {
        if (!window.confirm('Are you sure you want to mark this PO as received? This will increment stock levels across the selected warehouse.')) return;

        try {
            await inventoryApi.receivePurchaseOrder(poId);
            toast.success('Purchase Order Received! Stock levels updated.');
            fetchData();
        } catch (error) {
            toast.error('Failed to receive purchase order');
        }
    };

    const addItem = () => setItems([...items, { productId: 0, quantity: 1, unitCost: 0 }]);
    const updateItem = (index: number, field: string, value: number) => {
        const newItems = [...items];
        newItems[index] = { ...newItems[index], [field]: value };

        // Auto-fill unit cost from product if selected
        if (field === 'productId') {
            const product = products.find(p => p.id === value);
            if (product && product.cost) {
                newItems[index].unitCost = product.cost;
            } else if (product) {
                newItems[index].unitCost = product.price * 0.5; // fallback rough cost 
            }
        }
        setItems(newItems);
    };
    const removeItem = (index: number) => setItems(items.filter((_, i) => i !== index));

    if (loading) return <div className="p-8 text-center text-gray-500">Loading orders...</div>;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-lg font-bold text-gray-900 flex items-center">
                        <Truck className="w-5 h-5 mr-2 text-indigo-500" />
                        Purchase Orders
                    </h2>
                    <p className="text-sm text-gray-500">Create POs to restock inventory from your suppliers</p>
                </div>
                {!isCreating && (
                    <button
                        onClick={() => setIsCreating(true)}
                        className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Create PO</span>
                    </button>
                )}
            </div>

            {isCreating && (
                <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 mb-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">SUPPLIER NAME <span className="text-red-500">*</span></label>
                            <input
                                type="text"
                                value={supplierName}
                                onChange={(e) => setSupplierName(e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                placeholder="e.g. Acme Corp"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">DESTINATION WAREHOUSE <span className="text-red-500">*</span></label>
                            <select
                                value={warehouseId}
                                onChange={(e) => setWarehouseId(Number(e.target.value))}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value={0}>Select Receiving Warehouse...</option>
                                {warehouses.map(w => (
                                    <option key={w.id} value={w.id}>{w.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <div className="flex justify-between items-center mb-2">
                            <label className="block text-xs font-semibold text-gray-600">ORDER ITEMS <span className="text-red-500">*</span></label>
                            <button onClick={addItem} className="text-sm text-indigo-600 hover:text-indigo-800 font-medium">+ Add Item</button>
                        </div>

                        <div className="space-y-3">
                            {items.map((item, index) => (
                                <div key={index} className="flex items-center space-x-3 bg-white p-3 border border-gray-200 rounded-lg">
                                    <div className="flex-1">
                                        <select
                                            value={item.productId}
                                            onChange={(e) => updateItem(index, 'productId', Number(e.target.value))}
                                            className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:ring-1 focus:ring-indigo-500"
                                        >
                                            <option value={0}>Select Product...</option>
                                            {products.map(p => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="w-24">
                                        <input
                                            type="number"
                                            min="1"
                                            value={item.quantity}
                                            onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))}
                                            className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-sm focus:ring-1 focus:ring-indigo-500"
                                            placeholder="Qty"
                                        />
                                    </div>
                                    <div className="w-32 relative">
                                        <span className="absolute left-2.5 top-1.5 text-gray-500">{getCurrencySymbol()}</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={item.unitCost}
                                            onChange={(e) => updateItem(index, 'unitCost', Number(e.target.value))}
                                            className="w-full border border-gray-300 rounded-md pl-6 pr-2 py-1.5 text-sm focus:ring-1 focus:ring-indigo-500"
                                            placeholder="Cost"
                                        />
                                    </div>
                                    <div className="w-24 text-right font-medium text-sm text-gray-700">
                                        ${(item.quantity * item.unitCost).toFixed(2)}
                                    </div>
                                    <button onClick={() => removeItem(index)} className="text-gray-400 hover:text-red-500">
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                            ))}
                            {items.length === 0 && (
                                <div className="text-center py-4 bg-white border border-dashed border-gray-300 rounded-lg text-sm text-gray-500">
                                    Click "+ Add Item" to specify products for this order.
                                </div>
                            )}
                        </div>
                        {items.length > 0 && (
                            <div className="text-right mt-4 font-bold text-gray-900 border-t pt-2 border-gray-200">
                                Total Expected: ${items.reduce((sum, item) => sum + (item.quantity * item.unitCost), 0).toFixed(2)}
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-end space-x-3 pt-4">
                        <button onClick={() => setIsCreating(false)} className="px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors">
                            Cancel
                        </button>
                        <button onClick={handleCreate} className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors flex items-center shadow-sm">
                            <Save className="w-4 h-4 mr-2" />
                            Save & Issue PO
                        </button>
                    </div>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-gray-200">
                            <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">PO Number</th>
                            <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Supplier</th>
                            <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Warehouse</th>
                            <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                            <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                            <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {purchaseOrders.map((po) => (
                            <tr key={po.id} className="hover:bg-gray-50 transition-colors">
                                <td className="py-4 px-4 text-sm font-bold text-indigo-600">{po.orderNumber}</td>
                                <td className="py-4 px-4 text-sm text-gray-900">{po.supplierName}</td>
                                <td className="py-4 px-4 text-sm text-gray-500">{po.warehouse?.name || '-'}</td>
                                <td className="py-4 px-4 text-sm font-medium text-gray-900">{formatCurrency(po.totalAmount)}</td>
                                <td className="py-4 px-4 text-sm">
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${po.status === 'Received' ? 'bg-green-100 text-green-800' :
                                        po.status === 'Cancelled' ? 'bg-red-100 text-red-800' :
                                            'bg-blue-100 text-blue-800'
                                        }`}>
                                        {po.status}
                                    </span>
                                </td>
                                <td className="py-4 px-4 text-sm text-right space-x-2">
                                    {po.status !== 'Received' && po.status !== 'Cancelled' && (
                                        <button
                                            onClick={() => handleReceive(po.id)}
                                            className="text-white bg-green-600 hover:bg-green-700 px-3 py-1.5 rounded-md font-medium text-xs transition-colors inline-flex items-center shadow-sm"
                                        >
                                            <PackageSearch className="w-3.5 h-3.5 mr-1" />
                                            Receive Items
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))}
                        {purchaseOrders.length === 0 && !isCreating && (
                            <tr>
                                <td colSpan={6} className="py-8 text-center text-gray-500 text-sm">
                                    No purchase orders found. Click 'Create PO' to start restocking.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PurchaseOrdersTab;

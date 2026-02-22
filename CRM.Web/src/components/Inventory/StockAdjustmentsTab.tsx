import React, { useState, useEffect } from 'react';
import { inventoryApi, type StockAdjustment, type Warehouse } from '../../api/inventoryApi';
import api from '../../api/api';
import { ArrowRightLeft, Plus, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';

const StockAdjustmentsTab = () => {
    const [adjustments, setAdjustments] = useState<StockAdjustment[]>([]);
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);

    // Form state
    const [productId, setProductId] = useState<number>(0);
    const [warehouseId, setWarehouseId] = useState<number>(0);
    const [adjustmentType, setAdjustmentType] = useState('Add');
    const [quantity, setQuantity] = useState<number>(1);
    const [reason, setReason] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [adjData, whData, prodResponse] = await Promise.all([
                inventoryApi.getStockAdjustments(),
                inventoryApi.getWarehouses(),
                api.get('/products')
            ]);
            setAdjustments(adjData);
            setWarehouses(whData);
            setProducts(prodResponse.data);
        } catch (error) {
            toast.error('Failed to load stock adjustments data');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!productId || !warehouseId || !quantity) return toast.error('Please fill all required fields');
        try {
            await inventoryApi.createStockAdjustment({
                productId,
                warehouseId,
                adjustmentType,
                quantity,
                reason
            });
            toast.success('Stock adjusted successfully');
            setIsCreating(false);

            // Reset form
            setProductId(0);
            setWarehouseId(0);
            setAdjustmentType('Add');
            setQuantity(1);
            setReason('');

            fetchData();
        } catch (error) {
            toast.error('Failed to save adjustment');
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading adjustments...</div>;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-lg font-bold text-gray-900 flex items-center">
                        <ArrowRightLeft className="w-5 h-5 mr-2 text-indigo-500" />
                        Stock Adjustments
                    </h2>
                    <p className="text-sm text-gray-500">Log manual inventory discrepancies, damage, or audit results</p>
                </div>
                {!isCreating && (
                    <button
                        onClick={() => setIsCreating(true)}
                        className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        <span>New Adjustment</span>
                    </button>
                )}
            </div>

            {isCreating && (
                <div className="bg-gray-50 p-6 rounded-lg border border-gray-200 mb-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="col-span-1 md:col-span-2">
                            <label className="block text-xs font-semibold text-gray-600 mb-1">PRODUCT <span className="text-red-500">*</span></label>
                            <select
                                value={productId}
                                onChange={(e) => setProductId(Number(e.target.value))}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value={0}>Select Product...</option>
                                {products.map(p => (
                                    <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-span-1 md:col-span-2">
                            <label className="block text-xs font-semibold text-gray-600 mb-1">WAREHOUSE <span className="text-red-500">*</span></label>
                            <select
                                value={warehouseId}
                                onChange={(e) => setWarehouseId(Number(e.target.value))}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value={0}>Select Warehouse...</option>
                                {warehouses.map(w => (
                                    <option key={w.id} value={w.id}>{w.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">TYPE <span className="text-red-500">*</span></label>
                            <select
                                value={adjustmentType}
                                onChange={(e) => setAdjustmentType(e.target.value)}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            >
                                <option value="Add">Add to Stock</option>
                                <option value="Subtract">Remove from Stock</option>
                                <option value="Set">Set Absolute Quantity</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-gray-600 mb-1">QUANTITY <span className="text-red-500">*</span></label>
                            <input
                                type="number"
                                min="0"
                                value={quantity}
                                onChange={(e) => setQuantity(Number(e.target.value))}
                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            />
                        </div>
                        <div className="col-span-1 md:col-span-2 flex items-end">
                            <div className="flex-1 mr-4">
                                <label className="block text-xs font-semibold text-gray-600 mb-1">REASON / NOTES</label>
                                <input
                                    type="text"
                                    value={reason}
                                    onChange={(e) => setReason(e.target.value)}
                                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                                    placeholder="e.g. Audit correction, Damaged stock..."
                                />
                            </div>
                            <div className="flex items-center space-x-2">
                                <button onClick={handleCreate} className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 font-medium text-sm">
                                    Confirm Adjustment
                                </button>
                                <button onClick={() => setIsCreating(false)} className="bg-white border border-gray-300 text-gray-600 p-2 rounded-lg hover:bg-gray-50">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-gray-200">
                            <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                            <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Product</th>
                            <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Warehouse</th>
                            <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Adjustment</th>
                            <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Reason</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {adjustments.map((adj) => (
                            <tr key={adj.id} className="hover:bg-gray-50 transition-colors">
                                <td className="py-4 px-4 text-sm text-gray-500">
                                    {new Date(adj.adjustmentDate).toLocaleDateString()}
                                </td>
                                <td className="py-4 px-4 text-sm font-medium text-gray-900">
                                    {adj.product?.name || `Product ID ${adj.productId}`}
                                </td>
                                <td className="py-4 px-4 text-sm text-gray-500">
                                    {adj.warehouse?.name || `WH ID ${adj.warehouseId}`}
                                </td>
                                <td className="py-4 px-4 text-sm">
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${adj.adjustmentType === 'Add' ? 'bg-green-100 text-green-800' :
                                        adj.adjustmentType === 'Subtract' ? 'bg-red-100 text-red-800' :
                                            'bg-blue-100 text-blue-800'
                                        }`}>
                                        {adj.adjustmentType} {adj.quantity}
                                    </span>
                                </td>
                                <td className="py-4 px-4 text-sm text-gray-500">{adj.reason || '-'}</td>
                            </tr>
                        ))}
                        {adjustments.length === 0 && !isCreating && (
                            <tr>
                                <td colSpan={5} className="py-8 text-center text-gray-500 text-sm">
                                    No stock adjustments found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StockAdjustmentsTab;

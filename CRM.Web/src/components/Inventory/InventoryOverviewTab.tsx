import React, { useState, useEffect } from 'react';
import { inventoryApi, type Warehouse, type PurchaseOrder } from '../../api/inventoryApi';
import { Layers, Truck, ArrowRightLeft } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const InventoryOverviewTab = () => {
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [whData, poData] = await Promise.all([
                inventoryApi.getWarehouses(),
                inventoryApi.getPurchaseOrders()
            ]);
            setWarehouses(whData);
            setPurchaseOrders(poData);
        } catch (error) {
            console.error('Failed to load dashboard', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading dashboard...</div>;

    const pendingPOs = purchaseOrders.filter(po => po.status !== 'Received' && po.status !== 'Cancelled');
    const totalPendingValue = pendingPOs.reduce((sum, po) => sum + po.totalAmount, 0);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Active Warehouses</p>
                        <h3 className="text-3xl font-bold text-gray-900">{warehouses.filter(w => w.isActive).length}</h3>
                    </div>
                    <div className="p-4 bg-indigo-50 rounded-2xl">
                        <Layers className="w-8 h-8 text-indigo-600" />
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Pending Purchase Orders</p>
                        <h3 className="text-3xl font-bold text-gray-900">{pendingPOs.length}</h3>
                    </div>
                    <div className="p-4 bg-purple-50 rounded-2xl">
                        <Truck className="w-8 h-8 text-purple-600" />
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 flex items-center justify-between">
                    <div>
                        <p className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-1">Expected Inbound Value</p>
                        <h3 className="text-3xl font-bold text-gray-900">{formatCurrency(totalPendingValue)}</h3>
                    </div>
                    <div className="p-4 bg-green-50 rounded-2xl">
                        <ArrowRightLeft className="w-8 h-8 text-green-600" />
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                    <Truck className="w-5 h-5 mr-2 text-indigo-500" />
                    Incoming Shipments
                </h2>
                {pendingPOs.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">No incoming shipments at the moment.</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-gray-200">
                                    <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Order #</th>
                                    <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Supplier</th>
                                    <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Destination</th>
                                    <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {pendingPOs.map((po) => (
                                    <tr key={po.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="py-4 px-4 text-sm font-medium text-indigo-600">{po.orderNumber}</td>
                                        <td className="py-4 px-4 text-sm text-gray-900">{po.supplierName}</td>
                                        <td className="py-4 px-4 text-sm text-gray-500">{po.warehouse?.name || '-'}</td>
                                        <td className="py-4 px-4 text-sm font-medium text-gray-900">{formatCurrency(po.totalAmount)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default InventoryOverviewTab;

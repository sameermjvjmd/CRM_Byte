import React, { useState, useEffect } from 'react';
import { inventoryApi, type Warehouse } from '../../api/inventoryApi';
import { Settings, Plus, Save, X } from 'lucide-react';
import toast from 'react-hot-toast';

const WarehousesTab = () => {
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [newOrigin, setNewOrigin] = useState({ name: '', location: '' });

    useEffect(() => {
        fetchWarehouses();
    }, []);

    const fetchWarehouses = async () => {
        try {
            setLoading(true);
            const data = await inventoryApi.getWarehouses();
            setWarehouses(data);
        } catch (error) {
            toast.error('Failed to load warehouses');
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!newOrigin.name) return toast.error('Name is required');
        try {
            await inventoryApi.createWarehouse({ name: newOrigin.name, location: newOrigin.location, isActive: true });
            toast.success('Warehouse created successfully');
            setIsCreating(false);
            setNewOrigin({ name: '', location: '' });
            fetchWarehouses();
        } catch (error) {
            toast.error('Failed to create warehouse');
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading warehouses...</div>;

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-lg font-bold text-gray-900 flex items-center">
                        <Settings className="w-5 h-5 mr-2 text-indigo-500" />
                        Storage Locations
                    </h2>
                    <p className="text-sm text-gray-500">Manage your active warehouses and physical storage locations</p>
                </div>
                {!isCreating && (
                    <button
                        onClick={() => setIsCreating(true)}
                        className="flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        <span>Add Warehouse</span>
                    </button>
                )}
            </div>

            {isCreating && (
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 mb-6 flex items-end space-x-4">
                    <div className="flex-1">
                        <label className="block text-xs font-semibold text-gray-600 mb-1">WAREHOUSE NAME <span className="text-red-500">*</span></label>
                        <input
                            type="text"
                            value={newOrigin.name}
                            onChange={(e) => setNewOrigin({ ...newOrigin, name: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="e.g. Main Distribution Center"
                        />
                    </div>
                    <div className="flex-1">
                        <label className="block text-xs font-semibold text-gray-600 mb-1">LOCATION / ADDRESS</label>
                        <input
                            type="text"
                            value={newOrigin.location}
                            onChange={(e) => setNewOrigin({ ...newOrigin, location: e.target.value })}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="e.g. New York, NY"
                        />
                    </div>
                    <div className="flex items-center space-x-2">
                        <button onClick={handleCreate} className="bg-indigo-600 text-white p-2 rounded-lg hover:bg-indigo-700">
                            <Save className="w-5 h-5" />
                        </button>
                        <button onClick={() => setIsCreating(false)} className="bg-white border border-gray-300 text-gray-600 p-2 rounded-lg hover:bg-gray-50">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            )}

            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="border-b border-gray-200">
                            <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Name</th>
                            <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Location</th>
                            <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {warehouses.map((warehouse) => (
                            <tr key={warehouse.id} className="hover:bg-gray-50 transition-colors">
                                <td className="py-4 px-4 text-sm font-medium text-gray-900">{warehouse.name}</td>
                                <td className="py-4 px-4 text-sm text-gray-500">{warehouse.location || '-'}</td>
                                <td className="py-4 px-4 text-sm">
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${warehouse.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                        }`}>
                                        {warehouse.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {warehouses.length === 0 && !isCreating && (
                            <tr>
                                <td colSpan={3} className="py-8 text-center text-gray-500 text-sm">
                                    No warehouses found. Click 'Add Warehouse' to create one.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default WarehousesTab;

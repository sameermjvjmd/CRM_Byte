import React, { useState } from 'react';
import { Package, Truck, Layers, Settings, ArrowRightLeft } from 'lucide-react';
import WarehousesTab from '../components/Inventory/WarehousesTab';
import PurchaseOrdersTab from '../components/Inventory/PurchaseOrdersTab';
import StockAdjustmentsTab from '../components/Inventory/StockAdjustmentsTab';
import InventoryOverviewTab from '../components/Inventory/InventoryOverviewTab';

type TabView = 'overview' | 'warehouses' | 'purchase-orders' | 'adjustments';

const InventoryPage = () => {
    const [activeTab, setActiveTab] = useState<TabView>('overview');

    return (
        <div className="p-6 space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        INVENTORY & FULFILMENT
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">Manage stock across locations, issue purchase orders, and track adjustments</p>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="bg-white p-1 rounded-xl shadow-sm border border-gray-100 flex space-x-1 overflow-x-auto w-fit">
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`flex items-center space-x-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'overview'
                            ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                        }`}
                >
                    <Layers className="h-4 w-4" />
                    <span>OVERVIEW</span>
                </button>
                <button
                    onClick={() => setActiveTab('purchase-orders')}
                    className={`flex items-center space-x-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'purchase-orders'
                            ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                        }`}
                >
                    <Truck className="h-4 w-4" />
                    <span>PURCHASE ORDERS</span>
                </button>
                <button
                    onClick={() => setActiveTab('adjustments')}
                    className={`flex items-center space-x-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'adjustments'
                            ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                        }`}
                >
                    <ArrowRightLeft className="h-4 w-4" />
                    <span>STOCK ADJUSTMENTS</span>
                </button>
                <button
                    onClick={() => setActiveTab('warehouses')}
                    className={`flex items-center space-x-2 px-6 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${activeTab === 'warehouses'
                            ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                        }`}
                >
                    <Settings className="h-4 w-4" />
                    <span>WAREHOUSES</span>
                </button>
            </div>

            {/* Tab Content */}
            <div className="mt-6">
                {activeTab === 'overview' && <InventoryOverviewTab />}
                {activeTab === 'purchase-orders' && <PurchaseOrdersTab />}
                {activeTab === 'adjustments' && <StockAdjustmentsTab />}
                {activeTab === 'warehouses' && <WarehousesTab />}
            </div>
        </div>
    );
};

export default InventoryPage;

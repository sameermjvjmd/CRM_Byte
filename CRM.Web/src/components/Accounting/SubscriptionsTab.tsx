import React, { useState, useEffect } from 'react';
import { Repeat, Plus, Search, Filter, MoreHorizontal, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { subscriptionApi } from '../../api/subscriptionApi';
import type { Subscription } from '../../types/subscription';
import { formatCurrency } from '../../utils/formatters';
import SubscriptionFormModal from './SubscriptionFormModal';

const SubscriptionsTab = () => {
    const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedSubscription, setSelectedSubscription] = useState<Subscription | undefined>(undefined);

    useEffect(() => {
        fetchSubscriptions();
    }, []);

    const fetchSubscriptions = async () => {
        try {
            setLoading(true);
            const data = await subscriptionApi.getAll();
            setSubscriptions(data);
        } catch (error) {
            console.error('Error fetching subscriptions:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleProcessDue = async () => {
        try {
            await subscriptionApi.processDue();
            fetchSubscriptions();
            alert('Processed due invoices successfully');
        } catch (error) {
            console.error('Error processing due invoices:', error);
            alert('Failed to process due invoices');
        }
    };

    const handleCreate = () => {
        setSelectedSubscription(undefined);
        setIsModalOpen(true);
    };

    const handleEdit = (sub: Subscription) => {
        setSelectedSubscription(sub);
        setIsModalOpen(true);
    };

    const filteredSubscriptions = subscriptions.filter(sub =>
    (sub.contact?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.contact?.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.company?.name?.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (loading) {
        return (
            <div className="py-12 flex justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <SubscriptionFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                subscription={selectedSubscription}
                onSave={fetchSubscriptions}
            />

            {/* Subscriptions Actions */}
            <div className="flex items-center justify-between">
                <div className="relative w-96">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                    <input
                        type="text"
                        placeholder="Search subscriptions..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    />
                </div>
                <div className="flex items-center space-x-3">
                    <button
                        onClick={handleProcessDue}
                        className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center"
                    >
                        <Clock size={14} className="mr-2" />
                        Process Due
                    </button>
                    <button
                        onClick={handleCreate}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center"
                    >
                        <Plus size={14} className="mr-2" />
                        New Subscription
                    </button>
                </div>
            </div>

            {/* Subscriptions Grid/Table */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Client</th>
                            <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                            <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Frequency</th>
                            <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                            <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Next Billing</th>
                            <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredSubscriptions.length > 0 ? (
                            filteredSubscriptions.map((sub) => (
                                <tr key={sub.id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-bold text-slate-900">
                                            {sub.contact ? `${sub.contact.firstName} ${sub.contact.lastName}` : sub.company?.name}
                                        </div>
                                        <div className="text-[10px] text-slate-500 font-medium">Started {new Date(sub.startDate).toLocaleDateString()}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center w-max ${sub.status === 'Active' ? 'bg-emerald-100 text-emerald-600' :
                                            sub.status === 'Overdue' ? 'bg-orange-100 text-orange-600' :
                                                'bg-slate-100 text-slate-400'
                                            }`}>
                                            {sub.status === 'Active' ? <CheckCircle size={10} className="mr-1" /> : <AlertCircle size={10} className="mr-1" />}
                                            {sub.status}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center text-xs font-bold text-slate-600">
                                            <Repeat size={12} className="mr-1.5 text-slate-400" />
                                            {sub.billingFrequency}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="text-sm font-black text-slate-900">{formatCurrency(sub.price)}</div>
                                    </td>
                                    <td className="px-6 py-4 text-xs font-bold text-slate-500">
                                        {new Date(sub.nextBillingDate).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 text-left">
                                        <button
                                            onClick={() => handleEdit(sub)}
                                            className="p-2 hover:bg-slate-100 rounded-xl transition-all text-slate-400 hover:text-indigo-600"
                                        >
                                            <MoreHorizontal size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={6} className="px-6 py-12 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">
                                    No subscriptions found
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SubscriptionsTab;

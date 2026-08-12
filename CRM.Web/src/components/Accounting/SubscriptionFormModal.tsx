import React, { useState, useEffect } from 'react';
import { X, Search, Check } from 'lucide-react';
import { subscriptionApi } from '../../api/subscriptionApi';
import { companiesApi, type Company } from '../../api/companiesApi';
import api from '../../api/api';
import { productsApi, type Product } from '../../api/productsApi';
import type { Subscription } from '../../types/subscription';
import type { Contact } from '../../types/contact';
import { getCurrencySymbol } from '../../utils/formatters';

interface SubscriptionFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    subscription?: Subscription;
    onSave: () => void;
}

const SubscriptionFormModal: React.FC<SubscriptionFormModalProps> = ({
    isOpen,
    onClose,
    subscription,
    onSave
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [products, setProducts] = useState<Product[]>([]);

    // Form State
    const [companyId, setCompanyId] = useState<number | undefined>(subscription?.companyId);
    const [contactId, setContactId] = useState<number | undefined>(subscription?.contactId);
    const [productId, setProductId] = useState<number>(subscription?.productId || 0);
    const [price, setPrice] = useState<string>(subscription?.price.toString() || '');
    const [billingFrequency, setBillingFrequency] = useState(subscription?.billingFrequency || 'Monthly');
    const [startDate, setStartDate] = useState(subscription?.startDate.split('T')[0] || new Date().toISOString().split('T')[0]);
    const [status, setStatus] = useState(subscription?.status || 'Active');

    useEffect(() => {
        if (isOpen) {
            fetchInitialData();
            if (subscription) {
                setCompanyId(subscription.companyId);
                setContactId(subscription.contactId);
                setProductId(subscription.productId);
                setPrice(subscription.price.toString());
                setBillingFrequency(subscription.billingFrequency);
                setStartDate(subscription.startDate.split('T')[0]);
                setStatus(subscription.status);
            } else {
                // Reset for new
                setCompanyId(undefined);
                setContactId(undefined);
                setProductId(0);
                setPrice('');
                setBillingFrequency('Monthly');
                setStartDate(new Date().toISOString().split('T')[0]);
                setStatus('Active');
            }
        }
    }, [isOpen, subscription]);

    const fetchInitialData = async () => {
        try {
            const [companiesData, contactsData, productsData] = await Promise.all([
                companiesApi.getCompanies(),
                api.get('/contacts').then(res => res.data),
                productsApi.getAll()
            ]);
            setCompanies(companiesData);
            setContacts(contactsData);
            setProducts(productsData);
        } catch (error) {
            console.error('Error fetching form data:', error);
        }
    };

    const handleProductChange = (id: number) => {
        setProductId(id);
        const product = products.find(p => p.id === id);
        if (product) {
            setPrice(product.price.toString());
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const payload = {
                id: subscription?.id,
                companyId,
                contactId,
                productId,
                price: parseFloat(price),
                billingFrequency,
                startDate: new Date(startDate).toISOString(),
                status
            };

            if (subscription) {
                await subscriptionApi.update(subscription.id, payload);
            } else {
                await subscriptionApi.create(payload);
            }

            onSave();
            onClose();
        } catch (error) {
            console.error('Error saving subscription:', error);
            alert('Failed to save subscription');
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex items-center justify-between p-6 border-b border-slate-100">
                    <div>
                        <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">
                            {subscription ? 'Edit Subscription' : 'New Subscription'}
                        </h2>
                        <p className="text-xs text-slate-500 font-bold mt-0.5 uppercase tracking-widest">
                            Configure recurring billing details
                        </p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl transition-all">
                        <X size={20} className="text-slate-400" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                        {/* Client Selection */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Company</label>
                                <select
                                    value={companyId || ''}
                                    onChange={(e) => {
                                        setCompanyId(e.target.value ? Number(e.target.value) : undefined);
                                        if (e.target.value) setContactId(undefined);
                                    }}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                                >
                                    <option value="">None</option>
                                    {companies.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Contact</label>
                                <select
                                    value={contactId || ''}
                                    onChange={(e) => {
                                        setContactId(e.target.value ? Number(e.target.value) : undefined);
                                        if (e.target.value) setCompanyId(undefined);
                                    }}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                                >
                                    <option value="">None</option>
                                    {contacts.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
                                </select>
                            </div>
                        </div>

                        {/* Product & Price */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Product / Plan</label>
                                <select
                                    required
                                    value={productId}
                                    onChange={(e) => handleProductChange(Number(e.target.value))}
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none text-indigo-600"
                                >
                                    <option value="">Select a Product</option>
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Price</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">{getCurrencySymbol()}</span>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        placeholder="0.00"
                                        value={price}
                                        onChange={(e) => setPrice(e.target.value)}
                                        className="w-full pl-8 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-black focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-6">
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Billing Frequency</label>
                            <select
                                value={billingFrequency}
                                onChange={(e) => setBillingFrequency(e.target.value as any)}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                            >
                                <option value="Weekly">Weekly</option>
                                <option value="Monthly">Monthly</option>
                                <option value="Quarterly">Quarterly</option>
                                <option value="Yearly">Yearly</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Start Date</label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Status</label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value as any)}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all outline-none"
                            >
                                <option value="Active">Active</option>
                                <option value="Cancelled">Cancelled</option>
                                <option value="Overdue">Overdue</option>
                                <option value="Expired">Expired</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex items-center justify-end space-x-3 pt-6 border-t border-slate-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2.5 text-xs font-black uppercase tracking-widest text-slate-500 hover:text-slate-700 transition-all"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="px-8 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center disabled:opacity-50"
                        >
                            {isLoading ? (
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                            ) : (
                                <Check size={14} className="mr-2" />
                            )}
                            {subscription ? 'Update Subscription' : 'Create Subscription'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SubscriptionFormModal;

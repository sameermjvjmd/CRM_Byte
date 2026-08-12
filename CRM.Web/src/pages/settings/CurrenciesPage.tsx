import React, { useState, useEffect } from 'react';
import { currencyApi } from '../../api/currencyApi';
import type { Currency } from '../../types/currency';
import { Plus, Edit2, Trash2, CheckCircle2, XCircle, DollarSign, Settings, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';

export const CurrenciesPage = () => {
    const [currencies, setCurrencies] = useState<Currency[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSeeding, setIsSeeding] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCurrency, setEditingCurrency] = useState<Currency | null>(null);

    const [formData, setFormData] = useState({
        code: '',
        symbol: '',
        fullName: '',
        decimalPlaces: 2,
        exchangeRate: 1.0,
        subunitType: 'Cents',
        isBaseCurrency: false,
        isActive: true
    });

    useEffect(() => {
        loadCurrencies();
    }, []);

    const loadCurrencies = async () => {
        try {
            const data = await currencyApi.getCurrencies();
            setCurrencies(data);
        } catch (error) {
            toast.error('Failed to load currencies');
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (currency?: Currency) => {
        if (currency) {
            setEditingCurrency(currency);
            setFormData({
                code: currency.code,
                symbol: currency.symbol,
                fullName: currency.fullName,
                decimalPlaces: currency.decimalPlaces,
                exchangeRate: currency.exchangeRate,
                subunitType: currency.subunitType,
                isBaseCurrency: currency.isBaseCurrency,
                isActive: currency.isActive
            });
        } else {
            setEditingCurrency(null);
            setFormData({
                code: '',
                symbol: '',
                fullName: '',
                decimalPlaces: 2,
                exchangeRate: 1.0,
                subunitType: 'Cents',
                isBaseCurrency: false,
                isActive: true
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingCurrency(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingCurrency) {
                await currencyApi.updateCurrency(editingCurrency.id, formData);
                toast.success('Currency updated');
            } else {
                await currencyApi.createCurrency(formData);
                toast.success('Currency created');
            }
            handleCloseModal();
            loadCurrencies();
        } catch (error) {
            toast.error('Failed to save currency');
        }
    };

    const handleToggleActive = async (currency: Currency) => {
        if (currency.isBaseCurrency) {
            toast.error('Cannot deactivate the base currency');
            return;
        }
        try {
            await currencyApi.updateCurrency(currency.id, {
                ...currency,
                isActive: !currency.isActive
            });
            loadCurrencies();
        } catch (error) {
            toast.error('Failed to update currency status');
        }
    };

    const handleSeed = async () => {
        try {
            setIsSeeding(true);
            await currencyApi.seedCurrencies();
            toast.success('Currencies seeded successfully');
            loadCurrencies();
        } catch (error) {
            console.error('Error seeding currencies:', error);
            toast.error('Failed to seed currencies');
        } finally {
            setIsSeeding(false);
        }
    };

    const handleSetBase = async (id: number) => {
        try {
            await currencyApi.setBaseCurrency(id);
            toast.success('Base currency updated');
            loadCurrencies();
        } catch (error) {
            toast.error('Failed to set base currency');
        }
    };

    return (
        <div className="p-8 h-full overflow-y-auto bg-slate-50">
            <div className="max-w-5xl mx-auto">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-2xl font-black text-slate-800 flex items-center gap-3">
                            <DollarSign className="text-indigo-600" />
                            Manage Currencies
                        </h1>
                        <p className="text-slate-500 mt-1 text-sm">Configure exchange rates and regional currency settings</p>
                    </div>
                    <div className="flex items-center gap-3">
                        {currencies.length === 0 && (
                            <button
                                onClick={handleSeed}
                                disabled={isSeeding}
                                className="flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
                            >
                                <RefreshCw size={18} className={isSeeding ? "animate-spin" : ""} />
                                Seed Defaults
                            </button>
                        )}
                        <button
                            onClick={() => handleOpenModal()}
                            className="bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold text-sm hover:bg-indigo-700 flex items-center gap-2 shadow-sm"
                        >
                            <Plus size={16} />
                            New Currency
                        </button>
                    </div>
                </div>

                <div className="space-y-4">
                    {loading ? (
                        <div className="animate-pulse flex space-x-4">
                            <div className="flex-1 space-y-4 py-1">
                                <div className="h-20 bg-slate-200 rounded"></div>
                                <div className="h-20 bg-slate-200 rounded"></div>
                            </div>
                        </div>
                    ) : currencies.map(currency => (
                        <div key={currency.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-700 font-black text-lg">
                                    {currency.symbol}
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-slate-800">{currency.fullName} ({currency.code})</h3>
                                        {currency.isBaseCurrency && (
                                            <span className="bg-amber-100 text-amber-700 text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full">
                                                Base
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-sm text-slate-500 mt-0.5">
                                        Exchange Rate: 1 = {currency.exchangeRate} Base
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-bold text-slate-400">ACTIVE</span>
                                    <button
                                        onClick={() => handleToggleActive(currency)}
                                        className={`w-12 h-6 rounded-full transition-colors relative ${currency.isActive ? 'bg-indigo-600' : 'bg-slate-300'}`}
                                    >
                                        <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${currency.isActive ? 'translate-x-7' : 'translate-x-1'}`} />
                                    </button>
                                </div>
                                {!currency.isBaseCurrency && currency.isActive && (
                                    <button 
                                        onClick={() => handleSetBase(currency.id)}
                                        className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
                                    >
                                        Set as Base
                                    </button>
                                )}
                                <button
                                    onClick={() => handleOpenModal(currency)}
                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                >
                                    <Edit2 size={18} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
                        <h2 className="text-xl font-bold text-slate-800 mb-6">
                            {editingCurrency ? 'Edit Currency' : 'New Currency'}
                        </h2>
                        
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Code (USD)</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.code}
                                        onChange={e => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Symbol ($)</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.symbol}
                                        onChange={e => setFormData({ ...formData, symbol: e.target.value })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                </div>
                            </div>
                            
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name (e.g. US Dollar)</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.fullName}
                                    onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                                    className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Decimal Places</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="4"
                                        required
                                        value={formData.decimalPlaces}
                                        onChange={e => setFormData({ ...formData, decimalPlaces: parseInt(e.target.value) })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Exchange Rate</label>
                                    <input
                                        type="number"
                                        step="0.000001"
                                        required
                                        disabled={formData.isBaseCurrency}
                                        value={formData.exchangeRate}
                                        onChange={e => setFormData({ ...formData, exchangeRate: parseFloat(e.target.value) })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none disabled:opacity-50"
                                    />
                                </div>
                            </div>

                            <div className="pt-4 border-t border-slate-100">
                                <h4 className="text-sm font-bold text-slate-700 mb-3">Subunit Settings</h4>
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Subunit Type</label>
                                    <select
                                        value={formData.subunitType}
                                        onChange={e => setFormData({ ...formData, subunitType: e.target.value })}
                                        className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none"
                                    >
                                        <option value="Cents">Cents (USD, EUR, etc.)</option>
                                        <option value="Paise">Paise (INR)</option>
                                        <option value="Fils">Fils (AED, BHD, KWD)</option>
                                        <option value="Halalas">Halalas (SAR)</option>
                                        <option value="Dirhams">Dirhams (QAR)</option>
                                        <option value="Baisa">Baisa (OMR)</option>
                                        <option value="Pence">Pence (GBP)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-100">
                                <div>
                                    <h4 className="text-sm font-bold text-slate-700">Is Base Currency?</h4>
                                    <p className="text-xs text-slate-500">Uses 1.0 as exchange rate.</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setFormData(prev => ({ 
                                            ...prev, 
                                            isBaseCurrency: !prev.isBaseCurrency,
                                            exchangeRate: !prev.isBaseCurrency ? 1.0 : prev.exchangeRate
                                        }));
                                    }}
                                    className={`w-12 h-6 rounded-full transition-colors relative ${formData.isBaseCurrency ? 'bg-indigo-600' : 'bg-slate-300'}`}
                                >
                                    <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${formData.isBaseCurrency ? 'translate-x-7' : 'translate-x-1'}`} />
                                </button>
                            </div>

                            <div className="flex justify-end gap-3 pt-6">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="px-4 py-2 text-sm font-bold text-slate-600 hover:text-slate-800 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-700 shadow-sm shadow-indigo-200 transition-colors"
                                >
                                    Save Currency
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

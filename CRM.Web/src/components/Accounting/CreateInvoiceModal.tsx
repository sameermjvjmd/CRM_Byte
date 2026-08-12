import React, { useState, useEffect } from 'react';
import { X, Search, Globe, Calendar } from 'lucide-react';
import { accountingApi, type CreateInvoiceDto } from '../../api/accountingApi';
import { companiesApi, type Company } from '../../api/companiesApi';
import GCCVatSelector, { type GCCVatResult } from '../gcc/GCCVatSelector';
import toast from 'react-hot-toast';

interface CreateInvoiceModalProps {
    isOpen: boolean;
    onClose: () => void;
    onInvoiceCreated: () => void;
}

const CreateInvoiceModal: React.FC<CreateInvoiceModalProps> = ({ isOpen, onClose, onInvoiceCreated }) => {
    const [invoiceNumber, setInvoiceNumber] = useState('');
    const [amount, setAmount] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [selectedCompanyId, setSelectedCompanyId] = useState<number | undefined>(undefined);
    const [companies, setCompanies] = useState<Company[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [gccVat, setGccVat] = useState<GCCVatResult | null>(null);

    useEffect(() => {
        if (isOpen) {
            // ── Reset all state on every open ──
            setError(null);
            setAmount('');
            setDueDate('');
            setSelectedCompanyId(undefined);
            setGccVat(null);
            setInvoiceNumber(`INV-${Math.floor(1000 + Math.random() * 9000)}`);

            const fetchCompanies = async () => {
                try {
                    const data = await companiesApi.getCompanies();
                    setCompanies(data);
                } catch (err) {
                    console.error('Failed to fetch companies', err);
                }
            };
            fetchCompanies();
        }
    }, [isOpen]);


    const handleSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        // Client-side validation
        if (!invoiceNumber.trim()) {
            toast.error('Invoice number is required');
            return;
        }
        if (!amount || parseFloat(amount) <= 0) {
            toast.error('Please enter a valid net amount');
            return;
        }
        if (!dueDate) {
            toast.error('Due date is required');
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const netAmt = parseFloat(amount);
            const finalAmount = gccVat?.enabled ? gccVat.grossAmount : netAmt;
            const payload: CreateInvoiceDto = {
                invoiceNumber,
                amount: finalAmount,
                dueDate,
                companyId: selectedCompanyId,
                contactId: undefined
            };

            await accountingApi.createInvoice(payload);
            toast.success('Invoice created successfully!');
            onInvoiceCreated();
            onClose();
        } catch (err: any) {
            console.error('Failed to create invoice', err);
            const msg = err?.response?.data?.message
                || err?.response?.data?.title
                || 'Failed to create invoice. Please try again.';
            setError(msg);
            toast.error(msg);
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    // Show GCC currency when VAT is enabled, otherwise neutral
    const currencySymbol = gccVat?.enabled && gccVat.currencySymbolEn ? gccVat.currencySymbolEn : '$';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-slate-900/60 p-4">
            {/* Modal shell — flex column with max-height so it never overflows */}
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg flex flex-col ring-1 ring-gray-900/5" style={{ maxHeight: '90vh' }}>

                {/* ── Sticky Header ── */}
                <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-slate-100 flex-shrink-0">
                    <div>
                        <h2 className="text-xl font-black text-slate-900 tracking-tight">Create Invoice</h2>
                        <p className="text-sm text-slate-500 mt-0.5 font-medium">Issue a new invoice to your client</p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors ml-4 flex-shrink-0"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* ── Scrollable Body ── */}
                <div className="overflow-y-auto flex-1 px-6 py-5 space-y-4">

                    {error && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-xl text-sm font-medium flex items-center border border-red-100">
                            <div className="w-2 h-2 rounded-full bg-red-500 mr-2 flex-shrink-0" />
                            {error}
                        </div>
                    )}

                    {/* Invoice Number */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                            Invoice Number
                        </label>
                        <input
                            type="text"
                            required
                            value={invoiceNumber}
                            onChange={(e) => setInvoiceNumber(e.target.value)}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold text-slate-700"
                        />
                    </div>

                    {/* Client */}
                    <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                            Client (Company)
                        </label>
                        <div className="relative">
                            <select
                                value={selectedCompanyId || ''}
                                onChange={(e) => setSelectedCompanyId(Number(e.target.value))}
                                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold text-slate-700 appearance-none cursor-pointer"
                            >
                                <option value="">Select a client...</option>
                                {companies.map((company) => (
                                    <option key={company.id} value={company.id}>
                                        {company.name}
                                    </option>
                                ))}
                            </select>
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                <Search className="w-4 h-4" />
                            </div>
                        </div>
                    </div>

                    {/* Net Amount + Due Date */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                                Net Amount
                            </label>
                            <div className="flex items-stretch">
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    step="0.01"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="flex-1 min-w-0 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-l-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-bold text-slate-900"
                                    placeholder="0.00"
                                />
                                <span className="flex items-center px-3 bg-slate-100 border border-l-0 border-slate-200 rounded-r-xl text-xs font-black text-slate-500 whitespace-nowrap select-none">
                                    {currencySymbol}
                                </span>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">
                                Due Date
                            </label>
                            <div className="relative">
                                <input
                                    type="date"
                                    required
                                    value={dueDate}
                                    onChange={(e) => setDueDate(e.target.value)}
                                    className="w-full pl-4 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-semibold text-slate-700 [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:top-0"
                                />
                                <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                                    <Calendar className="w-5 h-5" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* GCC VAT Panel — key forces full remount/reset when modal reopens */}
                    <GCCVatSelector
                        key={invoiceNumber}
                        netAmount={parseFloat(amount) || 0}
                        onVatChange={setGccVat}
                    />

                    {/* Invoice Total Banner — only shown when GCC is on */}
                    {gccVat?.enabled && (
                        <div className="flex items-center justify-between px-4 py-3 bg-emerald-600 text-white rounded-xl">
                            <div className="flex items-center gap-2 min-w-0">
                                <Globe size={14} className="flex-shrink-0" />
                                <span className="text-xs font-bold uppercase tracking-wider truncate">
                                    Total incl. {gccVat.vatRatePercent}% VAT ({gccVat.countryNameEn})
                                </span>
                            </div>
                            <span className="text-base font-black ml-3 flex-shrink-0">
                                {gccVat.grossAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {gccVat.currencySymbolEn}
                            </span>
                        </div>
                    )}
                </div>

                {/* ── Sticky Footer with action buttons ── */}
                <div className="flex justify-end gap-3 px-6 py-4 border-t border-slate-100 flex-shrink-0 bg-white rounded-b-2xl">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-5 py-2.5 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={isLoading}
                        className="px-7 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-lg shadow-indigo-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? 'Creating...' : 'Create Invoice'}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default CreateInvoiceModal;

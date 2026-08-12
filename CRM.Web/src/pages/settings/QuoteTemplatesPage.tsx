import { useState, useEffect } from 'react';
import { Save, CheckCircle, RefreshCcw, Layout, Palette, Image as ImageIcon, FileText, Loader2, AlertCircle } from 'lucide-react';
import { Edit2, Plus, Trash2, Settings, Eye, Check, X, Smartphone, Monitor, ChevronRight } from 'lucide-react';
import api from '../../api/api';
import quoteTemplateApi from '../../api/quoteTemplateApi';
import type { QuoteTemplate } from '../../types/QuoteTemplate';
import { formatCurrency } from '../../utils/formatters';
import { toast } from 'react-hot-toast';

const QuoteTemplatesPage = () => {
    const [template, setTemplate] = useState<QuoteTemplate | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState<'branding' | 'colors' | 'layout' | 'content'>('branding');

    useEffect(() => {
        loadDefaultTemplate();
    }, []);

    const loadDefaultTemplate = async () => {
        try {
            const data = await quoteTemplateApi.getDefault();
            setTemplate(data);
        } catch (error) {
            console.error('Failed to load template:', error);
            toast.error('Failed to load template settings');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!template) return;
        setSaving(true);
        try {
            if (template.id) {
                await quoteTemplateApi.update(template.id, template);
            } else {
                const newTemplate = await quoteTemplateApi.create(template);
                setTemplate(newTemplate);
            }
            toast.success('Template settings saved successfully!');
        } catch (error) {
            console.error('Failed to save:', error);
            toast.error('Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (field: keyof QuoteTemplate, value: any) => {
        setTemplate(prev => prev ? { ...prev, [field]: value } : null);
    };

    if (loading) return <div className="flex justify-center items-center h-screen"><Loader2 className="animate-spin text-indigo-600" /></div>;
    if (!template) return <div className="p-8 text-center text-red-600">Failed to load template configuration.</div>;

    return (
        <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-slate-50">
            {/* Left Sidebar: Controls */}
            <div className="w-[400px] border-r border-slate-200 bg-white flex flex-col h-full shadow-xl z-10">
                <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                    <h2 className="font-bold text-slate-800 flex items-center gap-2">
                        <Layout className="text-indigo-600" size={20} />
                        Template Editor
                    </h2>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center gap-2 transition-all"
                    >
                        {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                        Save
                    </button>
                </div>

                <div className="flex border-b border-slate-200">
                    <button
                        onClick={() => setActiveTab('branding')}
                        className={`flex-1 py-3 text-xs font-medium border-b-2 transition-colors ${activeTab === 'branding' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        Branding
                    </button>
                    <button
                        onClick={() => setActiveTab('colors')}
                        className={`flex-1 py-3 text-xs font-medium border-b-2 transition-colors ${activeTab === 'colors' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        Colors
                    </button>
                    <button
                        onClick={() => setActiveTab('layout')}
                        className={`flex-1 py-3 text-xs font-medium border-b-2 transition-colors ${activeTab === 'layout' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        Layout
                    </button>
                    <button
                        onClick={() => setActiveTab('content')}
                        className={`flex-1 py-3 text-xs font-medium border-b-2 transition-colors ${activeTab === 'content' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
                    >
                        Content
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {activeTab === 'branding' && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-200">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Company Name</label>
                                <input
                                    type="text"
                                    value={template.companyName}
                                    onChange={(e) => handleChange('companyName', e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Company Address</label>
                                <textarea
                                    value={template.companyAddress}
                                    onChange={(e) => handleChange('companyAddress', e.target.value)}
                                    rows={3}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-none"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Logo URL</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={template.companyLogoUrl || ''}
                                        onChange={(e) => handleChange('companyLogoUrl', e.target.value)}
                                        placeholder="https://..."
                                        className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                                    />
                                    <div className="w-10 h-10 rounded border border-slate-200 flex items-center justify-center bg-slate-50 shrink-0 overflow-hidden">
                                        {template.companyLogoUrl ? (
                                            <img src={template.companyLogoUrl} alt="Logo" className="w-full h-full object-contain" onError={(e) => e.currentTarget.style.display = 'none'} />
                                        ) : (
                                            <ImageIcon size={16} className="text-slate-400" />
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'colors' && (
                        <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-200">
                            {[
                                { label: 'Primary Color', field: 'primaryColor', desc: 'Used for headers, totals, and accents' },
                                { label: 'Secondary Color', field: 'secondaryColor', desc: 'Used for table borders and secondary text' },
                                { label: 'Text Color', field: 'textColor', desc: 'Main body text color' },
                            ].map((item) => (
                                <div key={item.field}>
                                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">{item.label}</label>
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="color"
                                            value={template[item.field as keyof QuoteTemplate] as string}
                                            onChange={(e) => handleChange(item.field as keyof QuoteTemplate, e.target.value)}
                                            className="w-10 h-10 rounded cursor-pointer border-0 bg-transparent p-0"
                                        />
                                        <div className="flex-1">
                                            <input
                                                type="text"
                                                value={template[item.field as keyof QuoteTemplate] as string}
                                                onChange={(e) => handleChange(item.field as keyof QuoteTemplate, e.target.value)}
                                                className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-mono uppercase"
                                            />
                                            <p className="text-xs text-slate-400 mt-1">{item.desc}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'layout' && (
                        <div className="space-y-2 animate-in fade-in slide-in-from-left-4 duration-200">
                            <p className="text-xs font-bold text-slate-500 uppercase mb-2">Column Visibility</p>
                            {[
                                { label: 'Show SKU Column', field: 'showSku' },
                                { label: 'Show Quantity Column', field: 'showQuantity' },
                                { label: 'Show Discount Column', field: 'showDiscountColumn' },
                                { label: 'Show Tax Summary', field: 'showTaxSummary' },
                                { label: 'Show Shipping Section', field: 'showShipping' },
                                { label: 'Show Notes Section', field: 'showNotes' },
                            ].map((item) => (
                                <label key={item.field} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
                                    <span className="text-sm font-medium text-slate-700">{item.label}</span>
                                    <div className={`w-10 h-5 rounded-full relative transition-colors ${template[item.field as keyof QuoteTemplate] ? 'bg-indigo-500' : 'bg-slate-300'}`}>
                                        <input
                                            type="checkbox"
                                            checked={template[item.field as keyof QuoteTemplate] as boolean}
                                            onChange={(e) => handleChange(item.field as keyof QuoteTemplate, e.target.checked)}
                                            className="sr-only"
                                        />
                                        <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full transition-transform ${template[item.field as keyof QuoteTemplate] ? 'left-5.5' : 'left-0.5'}`} />
                                    </div>
                                </label>
                            ))}
                        </div>
                    )}

                    {activeTab === 'content' && (
                        <div className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-200">
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Default Terms & Conditions</label>
                                <textarea
                                    value={template.defaultTerms || ''}
                                    onChange={(e) => handleChange('defaultTerms', e.target.value)}
                                    rows={6}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none resize-none"
                                    placeholder="e.g. Payment due within 30 days..."
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Default Footer Text</label>
                                <input
                                    type="text"
                                    value={template.defaultFooter || ''}
                                    onChange={(e) => handleChange('defaultFooter', e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Right Panel: Live Preview */}
            <div className="flex-1 p-8 overflow-y-auto flex items-start justify-center bg-slate-100 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]">
                <div
                    className="bg-white shadow-2xl w-[210mm] min-h-[297mm] p-[15mm] relative"
                    style={{ color: template.textColor || '#000' }}
                >
                    {/* Header */}
                    <div className="flex justify-between items-start mb-12">
                        <div className="w-1/2">
                            {template.companyLogoUrl ? (
                                <img src={template.companyLogoUrl} alt="Logo" className="h-16 object-contain mb-4" />
                            ) : (
                                <div className="h-16 w-16 bg-slate-100 rounded flex items-center justify-center mb-4 text-xs text-slate-400">NO LOGO</div>
                            )}
                            <h1 className="text-2xl font-bold mb-1" style={{ color: template.primaryColor }}>{template.companyName}</h1>
                            <p className="whitespace-pre-line text-sm opacity-80">{template.companyAddress}</p>
                        </div>
                        <div className="text-right">
                            <h2 className="text-4xl font-black uppercase tracking-widest mb-4 opacity-10">INVOICE</h2>
                            <p className="font-bold">Invoice #: INV-2024-001</p>
                            <p>Date: {new Date().toLocaleDateString()}</p>
                            <p>Due Date: {new Date(Date.now() + 86400000 * 30).toLocaleDateString()}</p>
                        </div>
                    </div>

                    {/* Client Info */}
                    <div className="flex justify-between mb-12 pb-8 border-b" style={{ borderColor: template.secondaryColor }}>
                        <div>
                            <p className="font-bold text-xs uppercase opacity-60 mb-2">Bill To:</p>
                            <p className="font-bold">Acme Client Corp</p>
                            <p>John Doe</p>
                            <p>789 Innovation Drive</p>
                            <p>Tech City, TC 94000</p>
                        </div>
                        {template.showShipping && (
                            <div className="text-right">
                                <p className="font-bold text-xs uppercase opacity-60 mb-2">Ship To:</p>
                                <p className="font-bold">Acme Warehouse</p>
                                <p>Attn: Receiving Dept</p>
                                <p>789 Innovation Drive</p>
                                <p>Tech City, TC 94000</p>
                            </div>
                        )}
                    </div>

                    {/* Table */}
                    <table className="w-full mb-8">
                        <thead>
                            <tr style={{ backgroundColor: template.primaryColor, color: '#fff' }}>
                                <th className="py-2 px-3 text-left font-bold text-sm rounded-l">Item Description</th>
                                {template.showSku && <th className="py-2 px-3 text-left font-bold text-sm">SKU</th>}
                                {template.showQuantity && <th className="py-2 px-3 text-right font-bold text-sm">Qty</th>}
                                <th className="py-2 px-3 text-right font-bold text-sm">Rate</th>
                                {template.showDiscountColumn && <th className="py-2 px-3 text-right font-bold text-sm">Disc%</th>}
                                <th className="py-2 px-3 text-right font-bold text-sm rounded-r">Amount</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {[1, 2, 3].map((i) => (
                                <tr key={i} className="border-b last:border-0" style={{ borderColor: template.secondaryColor + '40' }}>
                                    <td className="py-3 px-3">
                                        <p className="font-bold">Premium Service Package {i}</p>
                                        <p className="text-xs opacity-60">Includes maintenance and support.</p>
                                    </td>
                                    {template.showSku && <td className="py-3 px-3 opacity-80">SRV-00{i}</td>}
                                    {template.showQuantity && <td className="py-3 px-3 text-right">{i * 2}</td>}
                                    <td className="py-3 px-3 text-right">{formatCurrency(150.00)}</td>
                                    {template.showDiscountColumn && <td className="py-3 px-3 text-right">0%</td>}
                                    <td className="py-3 px-3 text-right font-bold">{formatCurrency(150 * i * 2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    {/* Totals */}
                    <div className="flex justify-end mb-12">
                        <div className="w-1/3 space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="opacity-70">Subtotal</span>
                                <span className="font-bold">{formatCurrency(1000)}</span>
                            </div>
                            {template.showTaxSummary && (
                                <div className="flex justify-between text-sm">
                                    <span className="opacity-70">Tax (10%)</span>
                                    <span className="font-bold">{formatCurrency(100)}</span>
                                </div>
                            )}
                            <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2" style={{ borderColor: template.primaryColor, color: template.primaryColor }}>
                                <span>Total</span>
                                <span>{formatCurrency(1100)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Footer Content */}
                    <div className="mt-auto">
                        {template.showNotes && (
                            <div className="mb-6 p-4 rounded bg-slate-50 border border-slate-100">
                                <p className="font-bold text-xs uppercase opacity-60 mb-1">Notes</p>
                                <p className="text-sm italic opacity-80">Thank you for choosing us for your business needs.</p>
                            </div>
                        )}

                        {(template.defaultTerms) && (
                            <div className="mb-8">
                                <p className="font-bold text-xs uppercase opacity-60 mb-1">Terms & Conditions</p>
                                <p className="text-xs opacity-70 whitespace-pre-line">{template.defaultTerms}</p>
                            </div>
                        )}

                        <div className="text-center pt-8 border-t text-sm opacity-60" style={{ borderColor: template.secondaryColor }}>
                            {template.defaultFooter}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuoteTemplatesPage;

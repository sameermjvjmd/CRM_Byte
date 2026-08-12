import React, { useState, useEffect } from 'react';
import { 
    Globe, Calculator, ShieldCheck, FileCheck, CheckCircle2, 
    XCircle, RefreshCw, Landmark, Building, Percent, FileText, ArrowRight 
} from 'lucide-react';
import { gccComplianceApi, type GCCCountryVat, type GCCVatCalculationResult, type GCCTrnValidationResult } from '../api/gccComplianceApi';
import { useLanguage } from '../context/LanguageContext';
import toast from 'react-hot-toast';

export default function GCCCompliancePage() {
    const { language, isRtl, t } = useLanguage();
    const [countries, setCountries] = useState<GCCCountryVat[]>([]);
    const [selectedCountry, setSelectedCountry] = useState<string>('KSA');
    const [calcAmount, setCalcAmount] = useState<number>(1000);
    const [calcResult, setCalcResult] = useState<GCCVatCalculationResult | null>(null);
    const [trnInput, setTrnInput] = useState<string>('310123456700003');
    const [trnResult, setTrnResult] = useState<GCCTrnValidationResult | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    const loadData = async () => {
        try {
            setLoading(true);
            const rates = await gccComplianceApi.getVatRates();
            setCountries(rates);
            handleCalculate(1000, 'KSA');
            handleValidateTrn('310123456700003', 'KSA');
        } catch (err: any) {
            toast.error('Failed to load GCC tax rates');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleCalculate = async (amt: number, country: string) => {
        try {
            const res = await gccComplianceApi.calculateVat(amt, country);
            setCalcResult(res);
        } catch (e) {
            console.error(e);
        }
    };

    const handleValidateTrn = async (trn: string, country: string) => {
        try {
            const res = await gccComplianceApi.validateTrn(trn, country);
            setTrnResult(res);
        } catch (e) {
            console.error(e);
        }
    };

    const currentCountryInfo = countries.find(c => c.countryCode === selectedCountry) || countries[0];

    return (
        <div className="p-6 bg-slate-50 min-h-screen space-y-6">
            
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white rounded-2xl p-8 shadow-xl relative overflow-hidden">
                <div className="max-w-3xl space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-emerald-200 text-xs font-bold uppercase tracking-wider">
                        <Globe size={14} className="text-emerald-300" /> {isRtl ? 'الامتثال الضريبي والإقليمي بدول الخليج' : 'GCC Regional Tax & Compliance Engine'}
                    </div>
                    <h1 className="text-3xl font-black tracking-tight">
                        {isRtl ? 'الامتثال الضريبي والفواتير الثنائية بالخليج (ZATCA & FTA)' : 'GCC VAT & Dual-Language Compliance Center'}
                    </h1>
                    <p className="text-emerald-100 text-sm leading-relaxed">
                        {isRtl 
                            ? 'نظام متكامل يدعم متطلبات الفوترة الإلكترونية والضريبية بدول مجلس التعاون الخليجي باللغتين العربية والإنجليزية مع دعم كامل لاتجاه النص من اليمين إلى اليسار (RTL).'
                            : 'Fully integrated regional tax compliance for KSA (ZATCA), UAE (FTA), Bahrain, Oman, Qatar, and Kuwait with dual English/Arabic invoice generation.'}
                    </p>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center py-20">
                    <RefreshCw className="w-10 h-10 text-emerald-600 animate-spin" />
                </div>
            ) : (
                <>
                    {/* GCC Country VAT Matrix Cards */}
                    <div>
                        <h2 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                            <Landmark size={18} className="text-emerald-600" />
                            {isRtl ? 'مصفوفة ضريبة القيمة المضافة بدول الخليج' : 'GCC Member States VAT Rates Matrix'}
                        </h2>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            {countries.map((c) => {
                                const isSelected = selectedCountry === c.countryCode;
                                return (
                                    <div 
                                        key={c.countryCode}
                                        onClick={() => {
                                            setSelectedCountry(c.countryCode);
                                            handleCalculate(calcAmount, c.countryCode);
                                            handleValidateTrn(trnInput, c.countryCode);
                                        }}
                                        className={`p-4 rounded-xl border cursor-pointer transition-all ${isSelected ? 'bg-emerald-50/80 border-emerald-500 ring-2 ring-emerald-500/20 shadow-md' : 'bg-white border-slate-200 hover:border-emerald-300'}`}
                                    >
                                        <div className="text-xs font-bold text-slate-400 mb-1">{c.countryCode}</div>
                                        <div className="text-sm font-black text-slate-900 line-clamp-1">
                                            {isRtl ? c.countryNameAr : c.countryNameEn}
                                        </div>
                                        <div className="mt-3 flex items-baseline justify-between">
                                            <span className="text-2xl font-black text-emerald-700">{c.vatRatePercent}%</span>
                                            <span className="text-xs font-bold text-slate-500">{isRtl ? c.currencySymbolAr : c.currencySymbolEn}</span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Interactive Calculator & TRN Validator Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                        {/* Card 1: VAT Calculation Engine */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg"><Calculator size={18} /></div>
                                    <div>
                                        <h3 className="font-bold text-slate-900">{isRtl ? 'حاسبة ضريبة القيمة المضافة التفاعلية' : 'Interactive GCC VAT Calculator'}</h3>
                                        <p className="text-xs text-slate-500">{currentCountryInfo?.countryNameEn} ({currentCountryInfo?.vatRatePercent}% VAT)</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                                        {isRtl ? 'المبلغ الخاضع للضريبة (Net Amount)' : 'Net Taxable Amount'}
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            value={calcAmount}
                                            onChange={(e) => {
                                                const val = parseFloat(e.target.value) || 0;
                                                setCalcAmount(val);
                                                handleCalculate(val, selectedCountry);
                                            }}
                                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
                                        />
                                        <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400">
                                            {isRtl ? currentCountryInfo?.currencySymbolAr : currentCountryInfo?.currencySymbolEn}
                                        </span>
                                    </div>
                                </div>

                                {calcResult && (
                                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                                        <div className="flex justify-between text-xs font-semibold text-slate-600">
                                            <span>{isRtl ? 'المبلغ الخاضع للضريبة:' : 'Net Amount:'}</span>
                                            <span>{calcResult.netAmount.toLocaleString()} {isRtl ? calcResult.currencySymbolAr : calcResult.currencySymbolEn}</span>
                                        </div>
                                        <div className="flex justify-between text-xs font-semibold text-emerald-700">
                                            <span>{isRtl ? `مبلغ الضريبة (${calcResult.vatRatePercent}%):` : `VAT Amount (${calcResult.vatRatePercent}%):`}</span>
                                            <span>+{calcResult.vatAmount.toLocaleString()} {isRtl ? calcResult.currencySymbolAr : calcResult.currencySymbolEn}</span>
                                        </div>
                                        <div className="flex justify-between text-sm font-black text-slate-900 border-t border-slate-200 pt-2">
                                            <span>{isRtl ? 'المبلغ الإجمالي شامل الضريبة:' : 'Gross Total (Incl. VAT):'}</span>
                                            <span className="text-emerald-700">{calcResult.grossAmount.toLocaleString()} {isRtl ? calcResult.currencySymbolAr : calcResult.currencySymbolEn}</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Card 2: TRN Validator */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                                <div className="flex items-center gap-2">
                                    <div className="p-2 bg-blue-100 text-blue-700 rounded-lg"><ShieldCheck size={18} /></div>
                                    <div>
                                        <h3 className="font-bold text-slate-900">{isRtl ? 'مدقق الرقم الضريبي المعتمد' : 'GCC TRN Number Validator'}</h3>
                                        <p className="text-xs text-slate-500">{currentCountryInfo?.taxAuthorityEn}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase text-slate-600 mb-1.5">
                                        {isRtl ? 'الرقم الضريبي (Tax Registration Number)' : 'Tax Registration Number (TRN)'}
                                    </label>
                                    <input
                                        type="text"
                                        value={trnInput}
                                        onChange={(e) => {
                                            setTrnInput(e.target.value);
                                            handleValidateTrn(e.target.value, selectedCountry);
                                        }}
                                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-sm font-bold text-slate-900 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="e.g. 310123456700003"
                                    />
                                    <p className="text-[11px] text-slate-400 mt-1">{currentCountryInfo?.trnFormatDescription}</p>
                                </div>

                                {trnResult && (
                                    <div className={`p-4 rounded-xl border flex items-start gap-3 ${trnResult.isValid ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-red-50 border-red-200 text-red-900'}`}>
                                        {trnResult.isValid ? <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" /> : <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />}
                                        <div>
                                            <p className="text-xs font-bold">{isRtl ? trnResult.messageAr : trnResult.messageEn}</p>
                                            {trnResult.isValid && (
                                                <p className="text-xs font-mono font-bold mt-1 text-emerald-800">
                                                    Formatted: {trnResult.formattedTrn}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>

                    {/* Dual English / Arabic Tax Invoice Compliance Sample */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm space-y-6">
                        <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                            <div>
                                <span className="px-3 py-1 bg-slate-100 text-slate-800 rounded-full text-xs font-bold">
                                    {isRtl ? 'معاينة الفاتورة الضريبية الثنائية' : 'ZATCA / GCC Compliant Tax Invoice Preview'}
                                </span>
                                <h3 className="text-xl font-black text-slate-900 mt-2">
                                    TAX INVOICE — فاتورة ضريبية
                                </h3>
                            </div>
                            <div className="text-right">
                                <div className="text-xs font-bold text-slate-500">TRN / الرقم الضريبي</div>
                                <div className="text-sm font-mono font-black text-emerald-700">310123456700003</div>
                            </div>
                        </div>

                        {/* Invoice Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-900 text-white text-xs uppercase font-bold">
                                        <th className="p-3">Item / الوصف</th>
                                        <th className="p-3 text-center">Qty / الكمية</th>
                                        <th className="p-3 text-right">Price / السعر</th>
                                        <th className="p-3 text-right">VAT ({currentCountryInfo?.vatRatePercent}%)</th>
                                        <th className="p-3 text-right">Total / الإجمالي</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 text-xs">
                                    <tr>
                                        <td className="p-3 font-bold text-slate-800">CRM Enterprise SaaS Subscription — اشتراك البرامج Enterprise</td>
                                        <td className="p-3 text-center font-bold">1</td>
                                        <td className="p-3 text-right font-bold">1,000.00 {currentCountryInfo?.currencySymbolAr}</td>
                                        <td className="p-3 text-right font-bold text-emerald-700">{(1000 * (currentCountryInfo?.vatRatePercent / 100)).toFixed(2)} {currentCountryInfo?.currencySymbolAr}</td>
                                        <td className="p-3 text-right font-black text-slate-900">{(1000 * (1 + currentCountryInfo?.vatRatePercent / 100)).toFixed(2)} {currentCountryInfo?.currencySymbolAr}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}

        </div>
    );
}

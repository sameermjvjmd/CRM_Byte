import React, { useState, useEffect } from 'react';
import { Globe, ChevronDown, Percent } from 'lucide-react';
import { gccComplianceApi, type GCCCountryVat, type GCCVatCalculationResult } from '../../api/gccComplianceApi';

interface GCCVatSelectorProps {
    netAmount: number;
    onVatChange: (result: GCCVatResult) => void;
    className?: string;
}

export interface GCCVatResult {
    countryCode: string | null;
    countryNameEn: string;
    vatRatePercent: number;
    vatAmount: number;
    grossAmount: number;
    currencySymbolEn: string;
    currencySymbolAr: string;
    currencyCode: string;
    enabled: boolean;
}

const GCCVatSelector: React.FC<GCCVatSelectorProps> = ({ netAmount, onVatChange, className = '' }) => {
    const [countries, setCountries] = useState<GCCCountryVat[]>([]);
    const [enabled, setEnabled] = useState(false);
    const [selectedCode, setSelectedCode] = useState<string>('KSA');
    const [calcResult, setCalcResult] = useState<GCCVatCalculationResult | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        gccComplianceApi.getVatRates()
            .then(setCountries)
            .catch(() => {});
    }, []);

    useEffect(() => {
        if (!enabled || netAmount <= 0 || countries.length === 0) {
            onVatChange({
                countryCode: null,
                countryNameEn: '',
                vatRatePercent: 0,
                vatAmount: 0,
                grossAmount: netAmount,
                currencySymbolEn: '',
                currencySymbolAr: '',
                currencyCode: '',
                enabled: false
            });
            setCalcResult(null);
            return;
        }
        computeVat(netAmount, selectedCode);
    }, [enabled, netAmount, selectedCode, countries]);

    const computeVat = async (amount: number, code: string) => {
        setLoading(true);
        try {
            const res = await gccComplianceApi.calculateVat(amount, code);
            setCalcResult(res);
            const country = countries.find(c => c.countryCode === code);
            onVatChange({
                countryCode: code,
                countryNameEn: country?.countryNameEn || code,
                vatRatePercent: res.vatRatePercent,
                vatAmount: res.vatAmount,
                grossAmount: res.grossAmount,
                currencySymbolEn: res.currencySymbolEn,
                currencySymbolAr: res.currencySymbolAr,
                currencyCode: country?.currencyCode || 'USD',
                enabled: true
            });
        } catch {
            /* noop */
        } finally {
            setLoading(false);
        }
    };

    const selectedCountry = countries.find(c => c.countryCode === selectedCode);

    return (
        <div className={`rounded-xl border transition-all ${enabled ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 bg-slate-50'} ${className}`}>
            <div className="flex items-center justify-between px-4 py-3">
                <label className="flex items-center gap-2 cursor-pointer select-none" htmlFor="gcc-vat-toggle">
                    <Globe size={15} className={enabled ? 'text-emerald-600' : 'text-slate-400'} />
                    <span className={`text-xs font-bold uppercase tracking-widest ${enabled ? 'text-emerald-800' : 'text-slate-500'}`}>
                        GCC VAT (ZATCA / FTA)
                    </span>
                </label>
                <button
                    type="button"
                    id="gcc-vat-toggle"
                    onClick={() => setEnabled(v => !v)}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${enabled ? 'bg-emerald-500' : 'bg-slate-300'}`}
                    aria-pressed={enabled}
                >
                    <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${enabled ? 'translate-x-4' : 'translate-x-0.5'}`} />
                </button>
            </div>

            {enabled && (
                <div className="px-4 pb-4 space-y-3 border-t border-emerald-200">
                    <div className="mt-3">
                        <label className="block text-[10px] font-bold uppercase tracking-widest text-emerald-700 mb-1.5">
                            GCC Member State
                        </label>
                        <div className="relative">
                            <select
                                value={selectedCode}
                                onChange={(e) => setSelectedCode(e.target.value)}
                                className="w-full pl-4 pr-8 py-2 bg-white border border-emerald-200 rounded-lg text-sm font-bold text-slate-800 focus:ring-2 focus:ring-emerald-400 outline-none appearance-none cursor-pointer"
                            >
                                {countries.map(c => (
                                    <option key={c.countryCode} value={c.countryCode}>
                                        {c.countryNameEn} — {c.vatRatePercent}% VAT ({c.currencySymbolEn})
                                    </option>
                                ))}
                            </select>
                            <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                        </div>
                        {selectedCountry && (
                            <p className="text-[10px] text-emerald-600 font-semibold mt-1">
                                Authority: {selectedCountry.taxAuthorityEn} · {selectedCountry.trnFormatDescription}
                            </p>
                        )}
                    </div>

                    {calcResult && (
                        <div className="bg-white rounded-lg border border-emerald-200 divide-y divide-emerald-100 text-xs font-semibold">
                            <div className="flex justify-between px-3 py-2 text-slate-600">
                                <span>Net Amount</span>
                                <span>{calcResult.netAmount.toLocaleString()} {calcResult.currencySymbolEn}</span>
                            </div>
                            <div className="flex justify-between px-3 py-2 text-emerald-700">
                                <span className="flex items-center gap-1">
                                    <Percent size={11} />
                                    VAT ({calcResult.vatRatePercent}%)
                                </span>
                                <span>+ {calcResult.vatAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {calcResult.currencySymbolEn}</span>
                            </div>
                            <div className="flex justify-between px-3 py-2.5 text-slate-900 font-black bg-emerald-50 rounded-b-lg">
                                <span>Gross Total (Incl. VAT)</span>
                                <span className="text-emerald-700">{calcResult.grossAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {calcResult.currencySymbolEn}</span>
                            </div>
                        </div>
                    )}

                    {loading && (
                        <div className="text-[10px] text-emerald-600 font-semibold animate-pulse">
                            Calculating VAT...
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default GCCVatSelector;

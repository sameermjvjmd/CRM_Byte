import React from 'react';
import { formatCurrency } from '../../utils/formatters';
import type { BalanceSheetReport } from '../../api/accountingApi';

interface BalanceSheetReportProps {
    report: BalanceSheetReport | null;
    loading: boolean;
}

const BalanceSheetReportTab: React.FC<BalanceSheetReportProps> = ({ report, loading }) => {
    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    if (!report) {
        return <div className="p-8 text-center text-slate-500">No data available</div>;
    }

    return (
        <div className="bg-white rounded-xl border border-slate-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="text-lg font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <div className="w-2 h-6 bg-blue-500 rounded-full"></div>
                    Balance Sheet
                </h3>
            </div>

            <div className="p-6">
                <table className="w-full text-sm">
                    <tbody>
                        {/* Assets Section */}
                        <tr>
                            <td colSpan={2} className="py-3 font-black text-slate-900 border-b-2 border-slate-200">Assets</td>
                        </tr>
                        {report.assets.map((account, idx) => (
                            <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                                <td className="py-3 pl-4 text-slate-600 font-medium">{account.accountName}</td>
                                <td className="py-3 text-right text-slate-900">{formatCurrency(account.balance)}</td>
                            </tr>
                        ))}
                        <tr className="bg-blue-50/50">
                            <td className="py-4 pl-4 font-black text-blue-900 flex items-center gap-2">
                                Total Assets
                            </td>
                            <td className="py-4 text-right font-black text-blue-600 text-base">{formatCurrency(report.totalAssets)}</td>
                        </tr>

                        {/* Liabilities Section */}
                        <tr>
                            <td colSpan={2} className="py-3 mt-4 pt-6 font-black text-slate-900 border-b-2 border-slate-200">Liabilities</td>
                        </tr>
                        {report.liabilities.map((account, idx) => (
                            <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                                <td className="py-3 pl-4 text-slate-600 font-medium">{account.accountName}</td>
                                <td className="py-3 text-right text-slate-900">{formatCurrency(account.balance)}</td>
                            </tr>
                        ))}
                        <tr className="bg-orange-50/50 border-y border-orange-100">
                            <td className="py-4 pl-4 font-black text-orange-900 flex items-center gap-2">
                                Total Liabilities
                            </td>
                            <td className="py-4 text-right font-black text-orange-600 text-base">{formatCurrency(report.totalLiabilities)}</td>
                        </tr>

                        {/* Equity Section */}
                        <tr>
                            <td colSpan={2} className="py-3 mt-4 pt-6 font-black text-slate-900 border-b-2 border-slate-200">Equity</td>
                        </tr>
                        {report.equity.map((account, idx) => (
                            <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                                <td className="py-3 pl-4 text-slate-600 font-medium">{account.accountName}</td>
                                <td className="py-3 text-right text-slate-900">{formatCurrency(account.balance)}</td>
                            </tr>
                        ))}
                        <tr className="bg-emerald-50/50 border-y border-emerald-100">
                            <td className="py-4 pl-4 font-black text-emerald-900 flex items-center gap-2">
                                Total Equity
                            </td>
                            <td className="py-4 text-right font-black text-emerald-600 text-base">{formatCurrency(report.totalEquity)}</td>
                        </tr>

                        {/* Equation Checker A = L + E */}
                        <tr className="bg-slate-50 border-y-2 border-slate-200">
                            <td className="py-5 pl-4 font-black text-slate-900 text-sm flex items-center gap-2">
                                Liabilities & Equity
                            </td>
                            <td className="py-5 text-right font-black text-slate-900 text-base">{formatCurrency(report.totalLiabilities + report.totalEquity)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default BalanceSheetReportTab;

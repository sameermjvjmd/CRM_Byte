import React from 'react';
import { formatCurrency } from '../../utils/formatters';
import type { ProfitLossReport } from '../../api/accountingApi';

interface ProfitLossReportProps {
    report: ProfitLossReport | null;
    loading: boolean;
}

const ProfitLossReportTab: React.FC<ProfitLossReportProps> = ({ report, loading }) => {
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
                    <div className="w-2 h-6 bg-indigo-500 rounded-full"></div>
                    Profit & Loss Statement
                </h3>
            </div>

            <div className="p-6">
                <table className="w-full text-sm">
                    <tbody>
                        {/* Revenue Section */}
                        <tr>
                            <td colSpan={2} className="py-3 font-black text-slate-900 border-b-2 border-slate-200">Revenue</td>
                        </tr>
                        {report.revenueAccounts.map((account, idx) => (
                            <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                                <td className="py-3 pl-4 text-slate-600 font-medium">{account.accountName}</td>
                                <td className="py-3 text-right text-slate-900">{formatCurrency(account.balance)}</td>
                            </tr>
                        ))}
                        <tr className="bg-slate-50">
                            <td className="py-3 pl-4 font-bold text-slate-700">Total Revenue</td>
                            <td className="py-3 text-right font-black text-slate-900">{formatCurrency(report.totalRevenue)}</td>
                        </tr>

                        {/* COGS Section */}
                        <tr>
                            <td colSpan={2} className="py-3 mt-4 pt-6 font-black text-slate-900 border-b-2 border-slate-200">Cost of Goods Sold (COGS)</td>
                        </tr>
                        <tr className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                            <td className="py-3 pl-4 text-slate-600 font-medium">Cost of Goods Sold</td>
                            <td className="py-3 text-right text-slate-900">{formatCurrency(report.costOfGoodsSold)}</td>
                        </tr>
                        <tr className="bg-slate-50">
                            <td className="py-3 pl-4 font-bold text-slate-700">Total COGS</td>
                            <td className="py-3 text-right font-black text-slate-900">{formatCurrency(report.costOfGoodsSold)}</td>
                        </tr>

                        {/* Gross Profit */}
                        <tr className="bg-indigo-50/50 border-y border-indigo-100">
                            <td className="py-4 pl-4 font-black text-indigo-900 flex items-center gap-2">
                                Gross Profit
                                <span className="text-xs font-normal text-indigo-600/70">(Revenue - COGS)</span>
                            </td>
                            <td className="py-4 text-right font-black text-indigo-600 text-base">{formatCurrency(report.grossProfit)}</td>
                        </tr>

                        {/* Expenses Section */}
                        <tr>
                            <td colSpan={2} className="py-3 mt-4 pt-6 font-black text-slate-900 border-b-2 border-slate-200">Operating Expenses</td>
                        </tr>
                        {report.expenseAccounts.map((account, idx) => (
                            <tr key={idx} className="border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                                <td className="py-3 pl-4 text-slate-600 font-medium">{account.accountName}</td>
                                <td className="py-3 text-right text-slate-900">{formatCurrency(account.balance)}</td>
                            </tr>
                        ))}
                        <tr className="bg-slate-50">
                            <td className="py-3 pl-4 font-bold text-slate-700">Total Expenses</td>
                            <td className="py-3 text-right font-black text-slate-900">{formatCurrency(report.totalExpenses)}</td>
                        </tr>

                        {/* Net Income */}
                        <tr className="bg-emerald-50/50 border-y-2 border-emerald-200">
                            <td className="py-5 pl-4 font-black text-emerald-900 text-lg flex items-center gap-2">
                                <div className="w-1.5 h-6 bg-emerald-500 rounded-full"></div>
                                Net Income
                            </td>
                            <td className="py-5 text-right font-black text-emerald-600 text-lg">{formatCurrency(report.netIncome)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ProfitLossReportTab;

import React from 'react';
import { formatCurrency } from '../../utils/formatters';
import type { TrialBalanceReport } from '../../api/accountingApi';

interface TrialBalanceReportProps {
    report: TrialBalanceReport | null;
    loading: boolean;
}

const TrialBalanceReportTab: React.FC<TrialBalanceReportProps> = ({ report, loading }) => {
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
                    <div className="w-2 h-6 bg-purple-500 rounded-full"></div>
                    Trial Balance
                </h3>
            </div>

            <div className="p-6">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="bg-slate-50">
                            <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Account Details</th>
                            <th className="px-6 py-3 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Debit</th>
                            <th className="px-6 py-3 text-right text-[10px] font-black text-slate-400 uppercase tracking-widest">Credit</th>
                        </tr>
                    </thead>
                    <tbody>
                        {report.entries.map((entry, idx) => (
                            <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                                <td className="px-6 py-4 text-slate-700 font-medium">{entry.accountName}</td>
                                <td className="px-6 py-4 text-right text-slate-900">{entry.debit > 0 ? formatCurrency(entry.debit) : '-'}</td>
                                <td className="px-6 py-4 text-right text-slate-900">{entry.credit > 0 ? formatCurrency(entry.credit) : '-'}</td>
                            </tr>
                        ))}

                        <tr className="bg-indigo-50/30 border-y-2 border-slate-200">
                            <td className="px-6 py-4 font-black text-slate-900">Total</td>
                            <td className="px-6 py-4 text-right font-black text-indigo-700">{formatCurrency(report.totalDebits)}</td>
                            <td className="px-6 py-4 text-right font-black text-indigo-700">{formatCurrency(report.totalCredits)}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default TrialBalanceReportTab;

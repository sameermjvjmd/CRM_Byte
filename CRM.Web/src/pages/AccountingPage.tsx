import React, { useState, useEffect } from 'react';
import { DollarSign, FileText, TrendingUp, Calendar, Download, CheckCircle } from 'lucide-react';
import { accountingApi } from '../api/accountingApi';
import type { AccountingSummary, Transaction } from '../api/accountingApi';
import { formatCurrency } from '../utils/formatters';
import toast from 'react-hot-toast';
import api from '../api/api';

import CreateInvoiceModal from '../components/Accounting/CreateInvoiceModal';

import ProfitLossReportTab from '../components/Accounting/ProfitLossReportTab';
import BalanceSheetReportTab from '../components/Accounting/BalanceSheetReportTab';
import TrialBalanceReportTab from '../components/Accounting/TrialBalanceReportTab';
import SubscriptionsTab from '../components/Accounting/SubscriptionsTab';
import type { ProfitLossReport, BalanceSheetReport, TrialBalanceReport } from '../api/accountingApi';

type TabView = 'overview' | 'profit-loss' | 'balance-sheet' | 'trial-balance' | 'subscriptions';

const AccountingPage = () => {
    const [summary, setSummary] = useState<AccountingSummary | null>(null);
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateInvoiceModalOpen, setIsCreateInvoiceModalOpen] = useState(false);

    const [activeTab, setActiveTab] = useState<TabView>('overview');

    // Report States
    const [profitLoss, setProfitLoss] = useState<ProfitLossReport | null>(null);
    const [balanceSheet, setBalanceSheet] = useState<BalanceSheetReport | null>(null);
    const [trialBalance, setTrialBalance] = useState<TrialBalanceReport | null>(null);
    const [reportsLoading, setReportsLoading] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [summaryData, transactionsData] = await Promise.all([
                accountingApi.getSummary(),
                accountingApi.getTransactions()
            ]);
            setSummary(summaryData);
            setTransactions(transactionsData);
        } catch (error) {
            console.error('Error fetching accounting data:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchReports = async () => {
        try {
            setReportsLoading(true);
            const [pl, bs, tb] = await Promise.all([
                accountingApi.getProfitLoss(),
                accountingApi.getBalanceSheet(),
                accountingApi.getTrialBalance()
            ]);
            setProfitLoss(pl);
            setBalanceSheet(bs);
            setTrialBalance(tb);
        } catch (error) {
            console.error('Error fetching advanced reports:', error);
        } finally {
            setReportsLoading(false);
        }
    };

    useEffect(() => {
        if (activeTab !== 'overview' && !profitLoss) {
            fetchReports();
        }
    }, [activeTab]);

    const handleInvoiceCreated = () => {
        fetchData(); // Refresh data
    };

    const handleDownload = async (transaction: Transaction) => {
        try {
            await accountingApi.downloadInvoice(transaction.id, transaction.invoiceNumber);
        } catch (error) {
            console.error('Error downloading invoice:', error);
        }
    };

    const handleMarkPaid = async (transaction: Transaction) => {
        if (!confirm(`Mark invoice ${transaction.invoiceNumber} as Paid?\n\nAmount: ${formatCurrency(transaction.amount)}`)) return;
        try {
            await api.patch(`/accounting/invoices/${transaction.id}/status`, { status: 'Paid' });
            toast.success(`✅ Invoice ${transaction.invoiceNumber} marked as Paid!`);
            fetchData();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to update invoice status');
        }
    };


    if (loading) {
        return (
            <div className="p-6 flex items-center justify-center h-full">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="p-6 space-y-6">
            <CreateInvoiceModal
                isOpen={isCreateInvoiceModalOpen}
                onClose={() => setIsCreateInvoiceModalOpen(false)}
                onInvoiceCreated={handleInvoiceCreated}
            />

            {/* Header */}
            <div>
                <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Accounting & Finance</h1>
                <p className="text-sm text-slate-500 font-bold mt-1">Financial overview and management</p>
            </div>

            {/* Navigation Tabs */}
            <div className="flex space-x-1 bg-slate-200/50 p-1 rounded-xl w-max">
                <button
                    onClick={() => setActiveTab('overview')}
                    className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'overview'
                        ? 'bg-white text-indigo-600 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200'
                        }`}
                >
                    Overview
                </button>
                <button
                    onClick={() => setActiveTab('profit-loss')}
                    className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'profit-loss'
                        ? 'bg-white text-indigo-600 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200'
                        }`}
                >
                    Profit & Loss
                </button>
                <button
                    onClick={() => setActiveTab('balance-sheet')}
                    className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'balance-sheet'
                        ? 'bg-white text-indigo-600 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200'
                        }`}
                >
                    Balance Sheet
                </button>
                <button
                    onClick={() => setActiveTab('trial-balance')}
                    className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'trial-balance'
                        ? 'bg-white text-indigo-600 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200'
                        }`}
                >
                    Trial Balance
                </button>
                <button
                    onClick={() => setActiveTab('subscriptions')}
                    className={`px-4 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'subscriptions'
                        ? 'bg-white text-indigo-600 shadow-sm'
                        : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200'
                        }`}
                >
                    Subscriptions
                </button>
            </div>

            {activeTab === 'overview' && (
                <>
                    {/* Financial Summary */}
                    <div className="grid grid-cols-4 gap-6">
                        <div className="bg-white rounded-xl border border-slate-200 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                                    <DollarSign size={20} className="text-emerald-600" />
                                </div>
                                <TrendingUp size={16} className={`text-emerald-500 ${summary?.growthRate && summary.growthRate < 0 ? 'text-red-500 rotate-180' : ''}`} />
                            </div>
                            <div className="text-2xl font-black text-slate-900">{formatCurrency(summary?.totalRevenue || 0)}</div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Total Revenue</div>
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                                    <FileText size={20} className="text-blue-600" />
                                </div>
                            </div>
                            <div className="text-2xl font-black text-slate-900">{summary?.invoicesSent || 0}</div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Invoices Sent</div>
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
                                    <Calendar size={20} className="text-orange-600" />
                                </div>
                            </div>
                            <div className="text-2xl font-black text-slate-900">{formatCurrency(summary?.pendingPayments || 0)}</div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Pending Payments</div>
                        </div>

                        <div className="bg-white rounded-xl border border-slate-200 p-6">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                                    <TrendingUp size={20} className="text-purple-600" />
                                </div>
                            </div>
                            <div className="text-2xl font-black text-slate-900">
                                {summary?.growthRate ? (summary.growthRate > 0 ? '+' : '') : ''}
                                {summary?.growthRate?.toFixed(1)}%
                            </div>
                            <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Growth Rate</div>
                        </div>
                    </div>

                    {/* Recent Transactions */}
                    <div className="bg-white rounded-xl border border-slate-200">
                        <div className="p-6 border-b border-slate-100">
                            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400">Recent Transactions</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Invoice #</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Client</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Date</th>
                                        <th className="px-6 py-3 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.length > 0 ? (
                                        transactions.map((transaction: Transaction, idx: number) => (
                                            <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50">
                                                <td className="px-6 py-4 text-sm font-bold text-slate-700">{transaction.invoiceNumber}</td>
                                                <td className="px-6 py-4 text-sm font-bold text-slate-700">{transaction.clientName}</td>
                                                <td className="px-6 py-4 text-sm font-black text-slate-900">{formatCurrency(transaction.amount)}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${transaction.status === 'Paid' ? 'bg-emerald-100 text-emerald-600' :
                                                        transaction.status === 'Pending' || transaction.status === 'Sent' ? 'bg-orange-100 text-orange-600' :
                                                            'bg-red-100 text-red-600'
                                                        }`}>
                                                        {transaction.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-sm font-bold text-slate-500">{new Date(transaction.date).toLocaleDateString()}</td>
                                                <td className="px-6 py-4 flex items-center gap-1">
                                                    {transaction.status !== 'Paid' && (
                                                        <button
                                                            onClick={() => handleMarkPaid(transaction)}
                                                            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-lg hover:bg-emerald-700 transition-colors"
                                                            title="Mark as Paid"
                                                        >
                                                            <CheckCircle size={13} />
                                                            Paid
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleDownload(transaction)}
                                                        className="p-2 hover:bg-slate-100 rounded-lg transition-all"
                                                        title="Download Invoice"
                                                    >
                                                        <Download size={16} className="text-slate-400 hover:text-indigo-600" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="px-6 py-8 text-center text-slate-500 text-sm">
                                                No recent transactions found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="grid grid-cols-3 gap-6">
                        <button
                            onClick={() => setIsCreateInvoiceModalOpen(true)}
                            className="p-6 bg-white border border-slate-200 rounded-xl text-left hover:bg-indigo-50 hover:border-indigo-200 transition-all group"
                        >
                            <FileText size={24} className="text-slate-400 group-hover:text-indigo-600 mb-3" />
                            <div className="text-sm font-black text-slate-900 uppercase tracking-tight">Create Invoice</div>
                            <div className="text-xs text-slate-500 mt-1">Generate a new invoice</div>
                        </button>
                        <button className="p-6 bg-white border border-slate-200 rounded-xl text-left hover:bg-indigo-50 hover:border-indigo-200 transition-all group">
                            <Download size={24} className="text-slate-400 group-hover:text-indigo-600 mb-3" />
                            <div className="text-sm font-black text-slate-900 uppercase tracking-tight">Export Report</div>
                            <div className="text-xs text-slate-500 mt-1">Download financial reports</div>
                        </button>
                        <button className="p-6 bg-white border border-slate-200 rounded-xl text-left hover:bg-indigo-50 hover:border-indigo-200 transition-all group">
                            <TrendingUp size={24} className="text-slate-400 group-hover:text-indigo-600 mb-3" />
                            <div className="text-sm font-black text-slate-900 uppercase tracking-tight">View Analytics</div>
                            <div className="text-xs text-slate-500 mt-1">Financial trends and insights</div>
                        </button>
                    </div>
                </>
            )}

            {activeTab === 'profit-loss' && (
                <ProfitLossReportTab report={profitLoss} loading={reportsLoading} />
            )}

            {activeTab === 'balance-sheet' && (
                <BalanceSheetReportTab report={balanceSheet} loading={reportsLoading} />
            )}

            {activeTab === 'trial-balance' && (
                <TrialBalanceReportTab report={trialBalance} loading={reportsLoading} />
            )}

            {activeTab === 'subscriptions' && (
                <SubscriptionsTab />
            )}
        </div>
    );
};

export default AccountingPage;

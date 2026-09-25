import api from './api';

// Types
export interface AccountingSummary {
    totalRevenue: number;
    pendingPayments: number;
    invoicesSent: number;
    growthRate: number;
}

export interface Transaction {
    id: number;
    invoiceNumber: string;
    clientName: string;
    amount: number;
    status: string;
    date: string;
}

export interface AccountBalance {
    accountName: string;
    balance: number;
}

export interface TrialBalanceEntry {
    accountName: string;
    debit: number;
    credit: number;
}

export interface ProfitLossReport {
    totalRevenue: number;
    costOfGoodsSold: number;
    grossProfit: number;
    totalExpenses: number;
    netIncome: number;
    revenueAccounts: AccountBalance[];
    expenseAccounts: AccountBalance[];
}

export interface BalanceSheetReport {
    totalAssets: number;
    totalLiabilities: number;
    totalEquity: number;
    assets: AccountBalance[];
    liabilities: AccountBalance[];
    equity: AccountBalance[];
}

export interface TrialBalanceReport {
    totalDebits: number;
    totalCredits: number;
    entries: TrialBalanceEntry[];
}

// API Client
export interface CreateInvoiceDto {
    invoiceNumber: string;
    amount: number;
    dueDate: string;
    contactId?: number;
    companyId?: number;
}

export const accountingApi = {
    getSummary: async (): Promise<AccountingSummary> => {
        const response = await api.get<AccountingSummary>('/accounting/summary');
        return response.data;
    },

    getTransactions: async (): Promise<Transaction[]> => {
        const response = await api.get<Transaction[]>('/accounting/transactions');
        return response.data;
    },

    createInvoice: async (data: CreateInvoiceDto): Promise<void> => {
        await api.post('/accounting/invoices', data);
    },

    downloadInvoice: async (id: number, invoiceNumber: string): Promise<void> => {
        const response = await api.get(`/accounting/invoices/${id}/download`, {
            responseType: 'blob'
        });

        // Create a URL for the blob
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `Invoice-${invoiceNumber}.pdf`);
        document.body.appendChild(link);
        link.click();

        // Clean up
        link.parentNode?.removeChild(link);
        window.URL.revokeObjectURL(url);
    },

    getProfitLoss: async (startDate?: string, endDate?: string): Promise<ProfitLossReport> => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);

        const response = await api.get<ProfitLossReport>(`/accounting/profit-loss?${params.toString()}`);
        return response.data;
    },

    getBalanceSheet: async (asOfDate?: string): Promise<BalanceSheetReport> => {
        const params = new URLSearchParams();
        if (asOfDate) params.append('asOfDate', asOfDate);

        const response = await api.get<BalanceSheetReport>(`/accounting/balance-sheet?${params.toString()}`);
        return response.data;
    },

    getTrialBalance: async (asOfDate?: string): Promise<TrialBalanceReport> => {
        const params = new URLSearchParams();
        if (asOfDate) params.append('asOfDate', asOfDate);

        const response = await api.get<TrialBalanceReport>(`/accounting/trial-balance?${params.toString()}`);
        return response.data;
    }
};

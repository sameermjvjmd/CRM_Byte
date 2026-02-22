using CRM.Api.Data;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace CRM.Api.Services.Accounting
{
    public class FinanceService : IFinanceService
    {
        private readonly ApplicationDbContext _context;

        public FinanceService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<ProfitLossReport> GetProfitAndLossAsync(DateTime startDate, DateTime endDate)
        {
            // In a real accounting system, this would query journal entries mapped to P&L accounts.
            // Here, we approximate using Invoices (Revenue) and Payments (Cash). We'll assume COGS and Expenses are zero or derived placeholders for this CRM context.
            
            var invoices = await _context.Invoices
                .Where(i => i.IssueDate >= startDate && i.IssueDate <= endDate && (i.Status == "Paid" || i.Status == "Sent"))
                .ToListAsync();

            var totalRevenue = invoices.Sum(i => i.Amount);
            
            // Dummy Expenses for demonstration as true General Ledger isn't fully built yet
            var dummyExpenses = totalRevenue * 0.3m; 

            var report = new ProfitLossReport
            {
                TotalRevenue = totalRevenue,
                CostOfGoodsSold = totalRevenue * 0.1m, // Example 10% COGS
                TotalExpenses = dummyExpenses,
                RevenueAccounts = new List<AccountBalance>
                {
                    new AccountBalance { AccountName = "Sales Revenue", Balance = totalRevenue }
                },
                ExpenseAccounts = new List<AccountBalance>
                {
                    new AccountBalance { AccountName = "Operating Expenses", Balance = dummyExpenses * 0.7m },
                    new AccountBalance { AccountName = "Payroll", Balance = dummyExpenses * 0.3m }
                }
            };

            return report;
        }

        public async Task<BalanceSheetReport> GetBalanceSheetAsync(DateTime asOfDate)
        {
            var paidInvoices = await _context.Invoices
                .Where(i => i.Status == "Paid" && i.IssueDate <= asOfDate)
                .SumAsync(i => i.Amount);

            var pendingInvoices = await _context.Invoices
                .Where(i => (i.Status == "Sent" || i.Status == "Overdue") && i.IssueDate <= asOfDate)
                .SumAsync(i => i.Amount);

            // Approximations
            var cash = paidInvoices * 0.8m; // Assume some cash is spent
            var accountsReceivable = pendingInvoices;
            var totalAssets = cash + accountsReceivable;

            var accountsPayable = totalAssets * 0.2m; // Dummy liability
            var totalLiabilities = accountsPayable;

            var retainedEarnings = totalAssets - totalLiabilities; // A = L + E

            return new BalanceSheetReport
            {
                TotalAssets = totalAssets,
                TotalLiabilities = totalLiabilities,
                TotalEquity = retainedEarnings,
                Assets = new List<AccountBalance>
                {
                    new AccountBalance { AccountName = "Cash and Cash Equivalents", Balance = cash },
                    new AccountBalance { AccountName = "Accounts Receivable", Balance = accountsReceivable }
                },
                Liabilities = new List<AccountBalance>
                {
                    new AccountBalance { AccountName = "Accounts Payable", Balance = accountsPayable }
                },
                Equity = new List<AccountBalance>
                {
                    new AccountBalance { AccountName = "Retained Earnings", Balance = retainedEarnings }
                }
            };
        }

        public async Task<TrialBalanceReport> GetTrialBalanceAsync(DateTime asOfDate)
        {
            // Dummy Trial Balance generation based on the Balance Sheet and P&L approximations
            var bs = await GetBalanceSheetAsync(asOfDate);
            var pl = await GetProfitAndLossAsync(new DateTime(asOfDate.Year, 1, 1), asOfDate);

            var entries = new List<TrialBalanceEntry>
            {
                new TrialBalanceEntry { AccountName = "Cash", Debit = bs.Assets.FirstOrDefault(a => a.AccountName == "Cash and Cash Equivalents")?.Balance ?? 0, Credit = 0 },
                new TrialBalanceEntry { AccountName = "Accounts Receivable", Debit = bs.Assets.FirstOrDefault(a => a.AccountName == "Accounts Receivable")?.Balance ?? 0, Credit = 0 },
                new TrialBalanceEntry { AccountName = "Accounts Payable", Debit = 0, Credit = bs.Liabilities.FirstOrDefault(l => l.AccountName == "Accounts Payable")?.Balance ?? 0 },
                new TrialBalanceEntry { AccountName = "Sales Revenue", Debit = 0, Credit = pl.TotalRevenue },
                new TrialBalanceEntry { AccountName = "Cost of Goods Sold", Debit = pl.CostOfGoodsSold, Credit = 0 },
                new TrialBalanceEntry { AccountName = "Operating Expenses", Debit = pl.ExpenseAccounts.FirstOrDefault(e => e.AccountName == "Operating Expenses")?.Balance ?? 0, Credit = 0 },
                new TrialBalanceEntry { AccountName = "Payroll", Debit = pl.ExpenseAccounts.FirstOrDefault(e => e.AccountName == "Payroll")?.Balance ?? 0, Credit = 0 },
            };

            // Calculate Retained Earnings balancing plug
            var totalDebits = entries.Sum(e => e.Debit);
            var totalCredits = entries.Sum(e => e.Credit);
            var reDebit = totalCredits > totalDebits ? 0 : totalDebits - totalCredits;
            var reCredit = totalDebits > totalCredits ? 0 : totalCredits - totalDebits;

            entries.Add(new TrialBalanceEntry { AccountName = "Retained Earnings", Debit = reDebit, Credit = reCredit });

            return new TrialBalanceReport
            {
                TotalDebits = entries.Sum(e => e.Debit),
                TotalCredits = entries.Sum(e => e.Credit),
                Entries = entries
            };
        }
    }
}

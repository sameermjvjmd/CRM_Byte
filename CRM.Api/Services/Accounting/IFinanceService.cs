namespace CRM.Api.Services.Accounting
{
    using CRM.Api.Models.Accounting;
    using System;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public interface IFinanceService
    {
        Task<ProfitLossReport> GetProfitAndLossAsync(DateTime startDate, DateTime endDate);
        Task<BalanceSheetReport> GetBalanceSheetAsync(DateTime asOfDate);
        Task<TrialBalanceReport> GetTrialBalanceAsync(DateTime asOfDate);
    }

    public class ProfitLossReport
    {
        public decimal TotalRevenue { get; set; }
        public decimal CostOfGoodsSold { get; set; }
        public decimal GrossProfit => TotalRevenue - CostOfGoodsSold;
        public decimal TotalExpenses { get; set; }
        public decimal NetIncome => GrossProfit - TotalExpenses;

        public List<AccountBalance> RevenueAccounts { get; set; } = new List<AccountBalance>();
        public List<AccountBalance> ExpenseAccounts { get; set; } = new List<AccountBalance>();
    }

    public class BalanceSheetReport
    {
        public decimal TotalAssets { get; set; }
        public decimal TotalLiabilities { get; set; }
        public decimal TotalEquity { get; set; }

        public List<AccountBalance> Assets { get; set; } = new List<AccountBalance>();
        public List<AccountBalance> Liabilities { get; set; } = new List<AccountBalance>();
        public List<AccountBalance> Equity { get; set; } = new List<AccountBalance>();
    }

    public class TrialBalanceReport
    {
        public decimal TotalDebits { get; set; }
        public decimal TotalCredits { get; set; }
        public List<TrialBalanceEntry> Entries { get; set; } = new List<TrialBalanceEntry>();
    }

    public class AccountBalance
    {
        public string AccountName { get; set; } = string.Empty;
        public decimal Balance { get; set; }
    }

    public class TrialBalanceEntry
    {
        public string AccountName { get; set; } = string.Empty;
        public decimal Debit { get; set; }
        public decimal Credit { get; set; }
    }
}

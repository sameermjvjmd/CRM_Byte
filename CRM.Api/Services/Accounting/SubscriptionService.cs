using CRM.Api.Data;
using CRM.Api.Models.Accounting;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Services.Accounting
{
    public interface ISubscriptionService
    {
        Task<List<Subscription>> GetAllSubscriptionsAsync();
        Task<Subscription?> GetSubscriptionByIdAsync(int id);
        Task<Subscription> CreateSubscriptionAsync(Subscription subscription);
        Task<Subscription> UpdateSubscriptionAsync(Subscription subscription);
        Task<bool> DeleteSubscriptionAsync(int id);
        Task ProcessDueInvoicesAsync();
    }

    public class SubscriptionService : ISubscriptionService
    {
        private readonly ApplicationDbContext _context;

        public SubscriptionService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<List<Subscription>> GetAllSubscriptionsAsync()
        {
            return await _context.Subscriptions
                .Include(s => s.Contact)
                .Include(s => s.Company)
                .Include(s => s.Product)
                .ToListAsync();
        }

        public async Task<Subscription?> GetSubscriptionByIdAsync(int id)
        {
            return await _context.Subscriptions
                .Include(s => s.Contact)
                .Include(s => s.Company)
                .Include(s => s.Product)
                .FirstOrDefaultAsync(s => s.Id == id);
        }

        public async Task<Subscription> CreateSubscriptionAsync(Subscription subscription)
        {
            subscription.CreatedAt = DateTime.UtcNow;
            if (subscription.NextBillingDate == default)
            {
                subscription.NextBillingDate = CalculateNextBillingDate(subscription.StartDate, subscription.BillingFrequency);
            }

            _context.Subscriptions.Add(subscription);
            await _context.SaveChangesAsync();
            return subscription;
        }

        public async Task<Subscription> UpdateSubscriptionAsync(Subscription subscription)
        {
            subscription.LastModifiedAt = DateTime.UtcNow;
            _context.Subscriptions.Update(subscription);
            await _context.SaveChangesAsync();
            return subscription;
        }

        public async Task<bool> DeleteSubscriptionAsync(int id)
        {
            var subscription = await _context.Subscriptions.FindAsync(id);
            if (subscription == null) return false;

            _context.Subscriptions.Remove(subscription);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task ProcessDueInvoicesAsync()
        {
            var today = DateTime.UtcNow.Date;
            var dueSubscriptions = await _context.Subscriptions
                .Where(s => s.Status == "Active" && s.NextBillingDate.Date <= today)
                .ToListAsync();

            foreach (var sub in dueSubscriptions)
            {
                await GenerateInvoiceForSubscription(sub);
                
                // Update next billing date
                sub.NextBillingDate = CalculateNextBillingDate(sub.NextBillingDate, sub.BillingFrequency);
                sub.LastModifiedAt = DateTime.UtcNow;
            }

            await _context.SaveChangesAsync();
        }

        private async Task GenerateInvoiceForSubscription(Subscription sub)
        {
            var invoiceNumber = $"INV-{DateTime.UtcNow:yyyyMMdd}-{sub.Id}";
            
            var invoice = new Invoice
            {
                InvoiceNumber = invoiceNumber,
                Amount = sub.Price,
                Status = "Sent", // Auto-generated invoices are usually sent immediately
                IssueDate = DateTime.UtcNow,
                DueDate = DateTime.UtcNow.AddDays(14), // Default 14 days net
                ContactId = sub.ContactId,
                CompanyId = sub.CompanyId,
                SubscriptionId = sub.Id,
                CreatedAt = DateTime.UtcNow
            };

            _context.Invoices.Add(invoice);
        }

        private DateTime CalculateNextBillingDate(DateTime current, string frequency)
        {
            return frequency.ToLower() switch
            {
                "weekly" => current.AddDays(7),
                "monthly" => current.AddMonths(1),
                "quarterly" => current.AddMonths(3),
                "yearly" => current.AddYears(1),
                _ => current.AddMonths(1) // Default to monthly
            };
        }
    }

    public static class BillingFrequencies
    {
        public const string Weekly = "Weekly";
        public const string Monthly = "Monthly";
        public const string Quarterly = "Quarterly";
        public const string Yearly = "Yearly";
    }
}

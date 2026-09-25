using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CRM.Api.Data;
using CRM.Api.Models.Accounting;
using Microsoft.AspNetCore.Authorization;

namespace CRM.Api.Controllers
{
    using CRM.Api.Services.Accounting;

    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class AccountingController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IInvoicePdfService _pdfService;
        private readonly IFinanceService _financeService;

        public AccountingController(ApplicationDbContext context, IInvoicePdfService pdfService, IFinanceService financeService)
        {
            _context = context;
            _pdfService = pdfService;
            _financeService = financeService;
        }

        [HttpGet("invoices/{id}/download")]
        public async Task<IActionResult> DownloadInvoice(int id)
        {
            var invoice = await _context.Invoices
                .Include(i => i.Company)
                .Include(i => i.Contact)
                .FirstOrDefaultAsync(i => i.Id == id);

            if (invoice == null)
            {
                return NotFound();
            }

            var pdfBytes = _pdfService.GenerateInvoicePdf(invoice);
            return File(pdfBytes, "application/pdf", $"Invoice-{invoice.InvoiceNumber}.pdf");
        }

        [HttpGet("summary")]
        public async Task<IActionResult> GetSummary()
        {
            var totalRevenue = await _context.Invoices
                .Where(i => i.Status == "Paid")
                .SumAsync(i => i.Amount);

            var pendingPayments = await _context.Invoices
                .Where(i => i.Status == "Sent" || i.Status == "Overdue")
                .SumAsync(i => i.Amount);

            var invoicesSent = await _context.Invoices
                .CountAsync(i => i.Status != "Draft");

            // Simple growth calculation (compare this month vs last month revenue)
            var now = DateTime.UtcNow;
            var startOfMonth = new DateTime(now.Year, now.Month, 1);
            var startOfLastMonth = startOfMonth.AddMonths(-1);
            var endOfLastMonth = startOfMonth.AddDays(-1);

            var thisMonthRevenue = await _context.Invoices
                .Where(i => i.Status == "Paid" && i.IssueDate >= startOfMonth)
                .SumAsync(i => i.Amount);

            var lastMonthRevenue = await _context.Invoices
                .Where(i => i.Status == "Paid" && i.IssueDate >= startOfLastMonth && i.IssueDate <= endOfLastMonth)
                .SumAsync(i => i.Amount);

            double growthRate = 0;
            if (lastMonthRevenue > 0)
            {
                growthRate = (double)((thisMonthRevenue - lastMonthRevenue) / lastMonthRevenue) * 100;
            }

            return Ok(new
            {
                TotalRevenue = totalRevenue,
                PendingPayments = pendingPayments,
                InvoicesSent = invoicesSent,
                GrowthRate = growthRate
            });
        }

        [HttpGet("transactions")]
        public async Task<IActionResult> GetTransactions()
        {
            var transactions = await _context.Invoices
                .Include(i => i.Company)
                .OrderByDescending(i => i.IssueDate)
                .Take(10)
                .Select(i => new
                {
                    Id = i.Id,
                    InvoiceNumber = i.InvoiceNumber,
                    ClientName = i.Company != null ? i.Company.Name : (i.Contact != null ? (i.Contact.FirstName + " " + i.Contact.LastName) : "Unknown Client"),
                    Amount = i.Amount,
                    Status = i.Status,
                    Date = i.IssueDate
                })
                .ToListAsync();

            return Ok(transactions);
        }
        [HttpPatch("invoices/{id}/status")]
        public async Task<IActionResult> UpdateInvoiceStatus(int id, [FromBody] UpdateInvoiceStatusDto request)
        {
            var invoice = await _context.Invoices.FindAsync(id);
            if (invoice == null) return NotFound();

            var allowed = new[] { "Draft", "Sent", "Paid", "Overdue", "Cancelled" };
            if (!allowed.Contains(request.Status))
                return BadRequest(new { message = $"Invalid status. Allowed: {string.Join(", ", allowed)}" });

            invoice.Status = request.Status;
            invoice.LastModifiedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { id = invoice.Id, status = invoice.Status });
        }

        [HttpPost("invoices")]
        public async Task<IActionResult> CreateInvoice([FromBody] CRM.Api.DTOs.Accounting.CreateInvoiceDto request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var invoice = new Invoice
            {
                InvoiceNumber = request.InvoiceNumber,
                Amount = request.Amount,
                DueDate = request.DueDate,
                ContactId = request.ContactId,
                CompanyId = request.CompanyId,
                Status = "Draft",
                IssueDate = DateTime.UtcNow
            };

            _context.Invoices.Add(invoice);
            await _context.SaveChangesAsync();

            return Ok(invoice);
        }

        [HttpGet("profit-loss")]
        public async Task<IActionResult> GetProfitAndLoss([FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
        {
            Console.WriteLine("HIT GET PROFIT-LOSS!");
            var start = startDate ?? new DateTime(DateTime.UtcNow.Year, 1, 1);
            var end = endDate ?? DateTime.UtcNow;
            
            var report = await _financeService.GetProfitAndLossAsync(start, end);
            return Ok(report);
        }

        [HttpGet("balance-sheet")]
        public async Task<IActionResult> GetBalanceSheet([FromQuery] DateTime? asOfDate)
        {
            var date = asOfDate ?? DateTime.UtcNow;
            var report = await _financeService.GetBalanceSheetAsync(date);
            return Ok(report);
        }

        [HttpGet("trial-balance")]
        public async Task<IActionResult> GetTrialBalance([FromQuery] DateTime? asOfDate)
        {
            var date = asOfDate ?? DateTime.UtcNow;
            var report = await _financeService.GetTrialBalanceAsync(date);
            return Ok(report);
        }
    }

    public class UpdateInvoiceStatusDto
    {
        public string Status { get; set; } = string.Empty;
    }
}

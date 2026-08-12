using System.Linq.Expressions;
using Microsoft.EntityFrameworkCore;
using CRM.Api.Data;
using CRM.Api.DTOs.Reporting;
using CRM.Api.Models;
using CRM.Api.Models.Accounting;
using CRM.Api.Models.Marketing;
using CRM.Api.Models.Reporting; // For SavedReport

namespace CRM.Api.Services.Reporting
{
    public class ReportBuilderService : IReportBuilderService
    {
        private readonly ApplicationDbContext _context;

        public ReportBuilderService(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<SavedReportDto> CreateSavedReportAsync(int userId, CreateSavedReportDto dto)
        {
            var report = new SavedReport
            {
                Name = dto.Name,
                Description = dto.Description,
                Category = dto.Category,
                ReportType = dto.ReportType,
                Columns = dto.Columns,
                Filters = dto.Filters,
                Sorting = dto.Sorting,
                IsPublic = dto.IsPublic,
                CreatedByUserId = userId,
                CreatedAt = DateTime.UtcNow
            };

            _context.SavedReports.Add(report);
            await _context.SaveChangesAsync();

            return MapToDto(report);
        }

        public async Task<bool> DeleteSavedReportAsync(int id, int userId)
        {
            var report = await _context.SavedReports.FindAsync(id);
            if (report == null) return false;

            // Only owner can delete (or admin - handled by controller/policy usually, but basic check here)
            if (report.CreatedByUserId != userId) return false; // Simple check

            _context.SavedReports.Remove(report);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<SavedReportDto?> GetSavedReportAsync(int id)
        {
            var report = await _context.SavedReports.FindAsync(id);
            return report == null ? null : MapToDto(report);
        }

        public async Task<IEnumerable<SavedReportDto>> GetSavedReportsAsync(int userId, bool includePublic = true)
        {
            var query = _context.SavedReports.AsQueryable();

            if (includePublic)
            {
                query = query.Where(r => r.CreatedByUserId == userId || r.IsPublic);
            }
            else
            {
                query = query.Where(r => r.CreatedByUserId == userId);
            }

            return await query
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => MapToDto(r))
                .ToListAsync();
        }

        public async Task<ReportResultDto> ExecuteReportAsync(ReportRunRequestDto request, int userId)
        {
            var startTime = DateTime.UtcNow;
            
            ReportResultDto result;

            switch (request.Category)
            {
                case "Contacts":
                    result = await RunContactsReport(request);
                    break;
                case "Companies":
                    result = await RunCompaniesReport(request);
                    break;
                case "Opportunities":
                    result = await RunOpportunitiesReport(request);
                    break;
                case "Activities":
                    result = await RunActivitiesReport(request);
                    break;
                case "Invoices":
                    result = await RunInvoicesReport(request);
                    break;
                case "Quotes":
                    result = await RunQuotesReport(request);
                    break;
                case "Tickets":
                    result = await RunTicketsReport(request);
                    break;
                case "Products":
                    result = await RunProductsReport(request);
                    break;
                case "Campaigns":
                    result = await RunCampaignsReport(request);
                    break;
                case "Payments":
                    result = await RunPaymentsReport(request);
                    break;
                case "Subscriptions":
                    result = await RunSubscriptionsReport(request);
                    break;
                case "Users":
                    result = await RunUsersReport(request);
                    break;
                default:
                    throw new ArgumentException($"Category '{request.Category}' not supported yet.");
            }

            // Logging
            try
            {
                var executionTimeMs = (int)(DateTime.UtcNow - startTime).TotalMilliseconds;
                var log = new ReportExecutionLog
                {
                    SavedReportId = request.SavedReportId,
                    ReportName = request.ReportName ?? $"{request.Category} Report",
                    ExportFormat = "View", 
                    RowCount = result.TotalCount,
                    ExecutionTimeMs = executionTimeMs,
                    ExecutedByUserId = userId,
                    ExecutedAt = DateTime.UtcNow
                };

                _context.ReportExecutionLogs.Add(log);

                if (request.SavedReportId.HasValue)
                {
                    var savedReport = await _context.SavedReports.FindAsync(request.SavedReportId.Value);
                    if (savedReport != null)
                    {
                        savedReport.LastRunAt = DateTime.UtcNow;
                        savedReport.RunCount++;
                    }
                }

                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                // Should use logger here ideally
                Console.WriteLine($"Error logging report execution: {ex.Message}");
            }

            return result;
        }

        // ===========================================
        // CONTACTS REPORT
        // ===========================================
        private async Task<ReportResultDto> RunContactsReport(ReportRunRequestDto request)
        {
            var query = _context.Contacts
                .Include(c => c.Company)
                .AsQueryable();

            // 1. Filtering
            foreach (var filter in request.Filters)
            {
                if (string.IsNullOrWhiteSpace(filter.Value)) continue;

                switch (filter.Field)
                {
                    case "FirstName": query = ApplyStringFilter(query, c => c.FirstName, filter); break;
                    case "LastName": query = ApplyStringFilter(query, c => c.LastName, filter); break;
                    case "Email": query = ApplyStringFilter(query, c => c.Email, filter); break;
                    case "Phone": query = ApplyStringFilter(query, c => c.Phone, filter); break;
                    case "JobTitle": query = ApplyStringFilter(query, c => c.JobTitle, filter); break;
                    case "City": query = ApplyStringFilter(query, c => c.City, filter); break;
                    case "State": query = ApplyStringFilter(query, c => c.State, filter); break;
                    case "Status": query = ApplyStringFilter(query, c => c.Status, filter); break;
                    case "ContactSource": query = ApplyStringFilter(query, c => c.ContactSource, filter); break;
                    case "Company": query = ApplyStringFilter(query, c => c.Company.Name, filter); break;
                    case "CreatedAt": query = ApplyDateFilter(query, c => c.CreatedAt, filter); break;
                }
            }

            // 2. Sorting
            if (request.Sorting != null && !string.IsNullOrWhiteSpace(request.Sorting.Field))
            {
                bool asc = request.Sorting.Direction == "asc";
                switch (request.Sorting.Field)
                {
                    case "FirstName": query = asc ? query.OrderBy(c => c.FirstName) : query.OrderByDescending(c => c.FirstName); break;
                    case "LastName": query = asc ? query.OrderBy(c => c.LastName) : query.OrderByDescending(c => c.LastName); break;
                    case "Email": query = asc ? query.OrderBy(c => c.Email) : query.OrderByDescending(c => c.Email); break;
                    case "Company": query = asc ? query.OrderBy(c => c.Company.Name) : query.OrderByDescending(c => c.Company.Name); break;
                    case "CreatedAt": query = asc ? query.OrderBy(c => c.CreatedAt) : query.OrderByDescending(c => c.CreatedAt); break;
                    default: query = asc ? query.OrderBy(c => c.LastName) : query.OrderByDescending(c => c.LastName); break;
                }
            }
            else
            {
                query = query.OrderByDescending(c => c.CreatedAt);
            }

            // 3. Paging
            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((request.Page - 1) * request.PageSize)
                .Take(request.PageSize)
                .ToListAsync();

            // 4. Projection to Dictionary
            var rows = items.Select(item =>
            {
                var row = new Dictionary<string, object>();
                // Always include ID for linking
                row["Id"] = item.Id; 

                foreach (var col in request.Columns)
                {
                    row[col] = col switch
                    {
                        "FirstName" => item.FirstName,
                        "LastName" => item.LastName,
                        "Email" => item.Email ?? "",
                        "Phone" => item.Phone ?? "",
                        "JobTitle" => item.JobTitle ?? "",
                        "Company" => item.Company?.Name ?? "",
                        "Status" => item.Status ?? "",
                        "ContactSource" => item.ContactSource ?? "",
                        "CreatedAt" => item.CreatedAt.ToString("yyyy-MM-dd"),
                        "City" => item.City ?? "",
                        "State" => item.State ?? "",
                        _ => ""
                    };
                }
                return row;
            }).ToList();

            return new ReportResultDto
            {
                Columns = request.Columns,
                Rows = rows,
                TotalCount = totalCount,
                Page = request.Page,
                PageSize = request.PageSize
            };
        }

        // ===========================================
        // COMPANIES REPORT
        // ===========================================
        private async Task<ReportResultDto> RunCompaniesReport(ReportRunRequestDto request)
        {
            var query = _context.Companies
                .Include(c => c.Contacts)
                .AsQueryable();

            foreach (var filter in request.Filters)
            {
                if (string.IsNullOrWhiteSpace(filter.Value)) continue;
                switch (filter.Field)
                {
                    case "Name": query = ApplyStringFilter(query, c => c.Name, filter); break;
                    case "Industry": query = ApplyStringFilter(query, c => c.Industry, filter); break;
                    case "City": query = ApplyStringFilter(query, c => c.City, filter); break;
                    case "State": query = ApplyStringFilter(query, c => c.State, filter); break;
                    case "Phone": query = ApplyStringFilter(query, c => c.Phone, filter); break;
                    case "CreatedAt": query = ApplyDateFilter(query, c => c.CreatedAt, filter); break;
                }
            }

            if (request.Sorting != null)
            {
                bool asc = request.Sorting.Direction == "asc";
                switch (request.Sorting.Field)
                {
                    case "Name": query = asc ? query.OrderBy(c => c.Name) : query.OrderByDescending(c => c.Name); break;
                    case "Industry": query = asc ? query.OrderBy(c => c.Industry) : query.OrderByDescending(c => c.Industry); break;
                    case "ContactCount": query = asc ? query.OrderBy(c => c.Contacts.Count) : query.OrderByDescending(c => c.Contacts.Count); break;
                    case "CreatedAt": query = asc ? query.OrderBy(c => c.CreatedAt) : query.OrderByDescending(c => c.CreatedAt); break;
                    default: query = query.OrderBy(c => c.Name); break;
                }
            }

            var totalCount = await query.CountAsync();
            var items = await query.Skip((request.Page - 1) * request.PageSize).Take(request.PageSize).ToListAsync();

            var rows = items.Select(item =>
            {
                var row = new Dictionary<string, object>();
                row["Id"] = item.Id;
                foreach (var col in request.Columns)
                {
                    row[col] = col switch
                    {
                        "Name" => item.Name,
                        "Industry" => item.Industry ?? "",
                        "Website" => item.Website ?? "",
                        "Phone" => item.Phone ?? "",
                        "City" => item.City ?? "",
                        "State" => item.State ?? "",
                        "ContactCount" => item.Contacts?.Count ?? 0,
                        "CreatedAt" => item.CreatedAt.ToString("yyyy-MM-dd"),
                        _ => ""
                    };
                }
                return row;
            }).ToList();

            return new ReportResultDto { Columns = request.Columns, Rows = rows, TotalCount = totalCount, Page = request.Page, PageSize = request.PageSize };
        }

        // ===========================================
        // OPPORTUNITIES REPORT
        // ===========================================
        private async Task<ReportResultDto> RunOpportunitiesReport(ReportRunRequestDto request)
        {
            var query = _context.Opportunities
                .Include(o => o.Contact)
                .Include(o => o.Company)
                .AsQueryable();

            foreach (var filter in request.Filters)
            {
                if (string.IsNullOrWhiteSpace(filter.Value)) continue;
                switch (filter.Field)
                {
                    case "Name": query = ApplyStringFilter(query, c => c.Name, filter); break;
                    case "Stage": query = ApplyStringFilter(query, c => c.Stage, filter); break;
                    case "Type": query = ApplyStringFilter(query, c => c.Type, filter); break;
                    case "Source": query = ApplyStringFilter(query, c => c.Source, filter); break;
                    case "Contact": query = ApplyStringFilter(query, c => c.Contact.FirstName, filter); break; // Simple check
                    case "Company": query = ApplyStringFilter(query, c => c.Company.Name, filter); break;
                    case "Amount": query = ApplyNumberFilter(query, c => c.Amount, filter); break;
                    case "Probability": query = ApplyNumberFilter(query, c => c.Probability, filter); break;
                    case "ExpectedCloseDate": query = ApplyDateFilter(query, c => c.ExpectedCloseDate, filter); break;
                    case "CreatedAt": query = ApplyDateFilter(query, c => c.CreatedAt, filter); break;
                }
            }

            if (request.Sorting != null)
            {
                bool asc = request.Sorting.Direction == "asc";
                switch (request.Sorting.Field)
                {
                    case "Name": query = asc ? query.OrderBy(c => c.Name) : query.OrderByDescending(c => c.Name); break;
                    case "Amount": query = asc ? query.OrderBy(c => c.Amount) : query.OrderByDescending(c => c.Amount); break;
                    case "Stage": query = asc ? query.OrderBy(c => c.Stage) : query.OrderByDescending(c => c.Stage); break;
                    case "ExpectedCloseDate": query = asc ? query.OrderBy(c => c.ExpectedCloseDate) : query.OrderByDescending(c => c.ExpectedCloseDate); break;
                    default: query = query.OrderByDescending(c => c.CreatedAt); break;
                }
            }

            var totalCount = await query.CountAsync();
            var items = await query.Skip((request.Page - 1) * request.PageSize).Take(request.PageSize).ToListAsync();

            var rows = items.Select(item =>
            {
                var row = new Dictionary<string, object>();
                row["Id"] = item.Id;
                foreach (var col in request.Columns)
                {
                    row[col] = col switch
                    {
                        "Name" => item.Name,
                        "Amount" => item.Amount,
                        "Stage" => item.Stage,
                        "Probability" => item.Probability,
                        "Source" => item.Source ?? "",
                        "Type" => item.Type ?? "",
                        "ExpectedCloseDate" => item.ExpectedCloseDate.ToString("yyyy-MM-dd"),
                        "Contact" => item.Contact != null ? $"{item.Contact.FirstName} {item.Contact.LastName}" : "",
                        "Company" => item.Company?.Name ?? "",
                        "CreatedAt" => item.CreatedAt.ToString("yyyy-MM-dd"),
                        _ => ""
                    };
                }
                return row;
            }).ToList();

            return new ReportResultDto { Columns = request.Columns, Rows = rows, TotalCount = totalCount, Page = request.Page, PageSize = request.PageSize };
        }

        // ===========================================
        // ACTIVITIES REPORT
        // ===========================================
        private async Task<ReportResultDto> RunActivitiesReport(ReportRunRequestDto request)
        {
            var query = _context.Activities
                .Include(a => a.Contact)
                .AsQueryable();

            foreach (var filter in request.Filters)
            {
                if (string.IsNullOrWhiteSpace(filter.Value)) continue;
                switch (filter.Field)
                {
                    case "Subject": query = ApplyStringFilter(query, c => c.Subject, filter); break;
                    case "Type": query = ApplyStringFilter(query, c => c.Type, filter); break;
                    case "Category": query = ApplyStringFilter(query, c => c.Category, filter); break;
                    case "IsCompleted": 
                         if(bool.TryParse(filter.Value, out bool bVal)) query = query.Where(a => a.IsCompleted == bVal);
                         break;
                    case "Contact": query = ApplyStringFilter(query, c => c.Contact.FirstName, filter); break;
                    case "StartTime": query = ApplyDateFilter(query, c => c.StartTime, filter); break;
                    case "CreatedAt": query = ApplyDateFilter(query, c => c.CreatedAt, filter); break;
                }
            }

            if (request.Sorting != null)
            {
                bool asc = request.Sorting.Direction == "asc";
                switch (request.Sorting.Field)
                {
                    case "Subject": query = asc ? query.OrderBy(c => c.Subject) : query.OrderByDescending(c => c.Subject); break;
                    case "StartTime": query = asc ? query.OrderBy(c => c.StartTime) : query.OrderByDescending(c => c.StartTime); break;
                    default: query = query.OrderByDescending(c => c.StartTime); break;
                }
            }

            var totalCount = await query.CountAsync();
            var items = await query.Skip((request.Page - 1) * request.PageSize).Take(request.PageSize).ToListAsync();

            var rows = items.Select(item =>
            {
                var row = new Dictionary<string, object>();
                row["Id"] = item.Id;
                foreach (var col in request.Columns)
                {
                    row[col] = col switch
                    {
                        "Subject" => item.Subject,
                        "Type" => item.Type,
                        "Category" => item.Category ?? "",
                        "StartTime" => item.StartTime.ToString("yyyy-MM-dd HH:mm"),
                        "IsCompleted" => item.IsCompleted,
                        "Contact" => item.Contact != null ? $"{item.Contact.FirstName} {item.Contact.LastName}" : "",
                        "CreatedAt" => item.CreatedAt.ToString("yyyy-MM-dd"),
                        _ => ""
                    };
                }
                return row;
            }).ToList();

            return new ReportResultDto { Columns = request.Columns, Rows = rows, TotalCount = totalCount, Page = request.Page, PageSize = request.PageSize };
        }

        // ===========================================
        // INVOICES REPORT
        // ===========================================
        private async Task<ReportResultDto> RunInvoicesReport(ReportRunRequestDto request)
        {
            var query = _context.Invoices
                .Include(i => i.Company)
                .Include(i => i.Contact)
                .AsQueryable();

            if (request.Columns == null || !request.Columns.Any())
            {
                request.Columns = new List<string> { "InvoiceNumber", "Amount", "Status", "IssueDate", "DueDate", "Company", "CreatedAt" };
            }

            foreach (var filter in request.Filters)
            {
                if (string.IsNullOrWhiteSpace(filter.Value)) continue;

                switch (filter.Field)
                {
                    case "InvoiceNumber": query = ApplyStringFilter(query, i => i.InvoiceNumber, filter); break;
                    case "Status": query = ApplyStringFilter(query, i => i.Status, filter); break;
                    case "Amount": query = ApplyNumberFilter(query, i => i.Amount, filter); break;
                    case "Company": query = ApplyStringFilter(query, i => i.Company.Name, filter); break;
                    case "Contact": query = ApplyStringFilter(query, i => i.Contact.FirstName, filter); break;
                    case "IssueDate": query = ApplyDateFilter(query, i => i.IssueDate, filter); break;
                    case "DueDate": query = ApplyDateFilter(query, i => i.DueDate, filter); break;
                    case "CreatedAt": query = ApplyDateFilter(query, i => i.CreatedAt, filter); break;
                }
            }

            if (request.Sorting != null && !string.IsNullOrWhiteSpace(request.Sorting.Field))
            {
                bool asc = request.Sorting.Direction == "asc";
                switch (request.Sorting.Field)
                {
                    case "InvoiceNumber": query = asc ? query.OrderBy(i => i.InvoiceNumber) : query.OrderByDescending(i => i.InvoiceNumber); break;
                    case "Amount": query = asc ? query.OrderBy(i => i.Amount) : query.OrderByDescending(i => i.Amount); break;
                    case "Status": query = asc ? query.OrderBy(i => i.Status) : query.OrderByDescending(i => i.Status); break;
                    case "IssueDate": query = asc ? query.OrderBy(i => i.IssueDate) : query.OrderByDescending(i => i.IssueDate); break;
                    case "DueDate": query = asc ? query.OrderBy(i => i.DueDate) : query.OrderByDescending(i => i.DueDate); break;
                    case "CreatedAt": query = asc ? query.OrderBy(i => i.CreatedAt) : query.OrderByDescending(i => i.CreatedAt); break;
                    default: query = asc ? query.OrderBy(i => i.CreatedAt) : query.OrderByDescending(i => i.CreatedAt); break;
                }
            }
            else
            {
                query = query.OrderByDescending(i => i.CreatedAt);
            }

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((request.Page - 1) * request.PageSize)
                .Take(request.PageSize)
                .ToListAsync();

            var rows = items.Select(item =>
            {
                var row = new Dictionary<string, object>();
                row["Id"] = item.Id;

                foreach (var col in request.Columns)
                {
                    row[col] = col switch
                    {
                        "InvoiceNumber" => item.InvoiceNumber,
                        "Amount" => item.Amount,
                        "Status" => item.Status ?? "",
                        "IssueDate" => item.IssueDate.ToString("yyyy-MM-dd"),
                        "DueDate" => item.DueDate.ToString("yyyy-MM-dd"),
                        "Company" => item.Company?.Name ?? "",
                        "Contact" => item.Contact != null ? $"{item.Contact.FirstName} {item.Contact.LastName}" : "",
                        "CreatedAt" => item.CreatedAt.ToString("yyyy-MM-dd"),
                        _ => ""
                    };
                }
                return row;
            }).ToList();

            return new ReportResultDto { Columns = request.Columns, Rows = rows, TotalCount = totalCount, Page = request.Page, PageSize = request.PageSize };
        }

        // ===========================================
        // QUOTES REPORT
        // ===========================================
        private async Task<ReportResultDto> RunQuotesReport(ReportRunRequestDto request)
        {
            var query = _context.Quotes
                .Include(q => q.Company)
                .Include(q => q.Contact)
                .AsQueryable();

            if (request.Columns == null || !request.Columns.Any())
            {
                request.Columns = new List<string> { "Subject", "QuoteNumber", "Status", "Company", "Contact", "CreatedAt" };
            }

            foreach (var filter in request.Filters)
            {
                if (string.IsNullOrWhiteSpace(filter.Value)) continue;

                switch (filter.Field)
                {
                    case "Subject": query = ApplyStringFilter(query, q => q.Subject, filter); break;
                    case "QuoteNumber": query = ApplyStringFilter(query, q => q.QuoteNumber, filter); break;
                    case "Status": query = ApplyStringFilter(query, q => q.Status, filter); break;
                    case "Company": query = ApplyStringFilter(query, q => q.Company.Name, filter); break;
                    case "Contact": query = ApplyStringFilter(query, q => q.Contact.FirstName, filter); break;
                    case "CreatedAt": query = ApplyDateFilter(query, q => q.CreatedAt, filter); break;
                }
            }

            if (request.Sorting != null && !string.IsNullOrWhiteSpace(request.Sorting.Field))
            {
                bool asc = request.Sorting.Direction == "asc";
                switch (request.Sorting.Field)
                {
                    case "Subject": query = asc ? query.OrderBy(q => q.Subject) : query.OrderByDescending(q => q.Subject); break;
                    case "QuoteNumber": query = asc ? query.OrderBy(q => q.QuoteNumber) : query.OrderByDescending(q => q.QuoteNumber); break;
                    case "Status": query = asc ? query.OrderBy(q => q.Status) : query.OrderByDescending(q => q.Status); break;
                    case "CreatedAt": query = asc ? query.OrderBy(q => q.CreatedAt) : query.OrderByDescending(q => q.CreatedAt); break;
                    default: query = asc ? query.OrderBy(q => q.CreatedAt) : query.OrderByDescending(q => q.CreatedAt); break;
                }
            }
            else
            {
                query = query.OrderByDescending(q => q.CreatedAt);
            }

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((request.Page - 1) * request.PageSize)
                .Take(request.PageSize)
                .ToListAsync();

            var rows = items.Select(item =>
            {
                var row = new Dictionary<string, object>();
                row["Id"] = item.Id;

                foreach (var col in request.Columns)
                {
                    row[col] = col switch
                    {
                        "Subject" => item.Subject,
                        "QuoteNumber" => item.QuoteNumber,
                        "Status" => item.Status ?? "",
                        "Company" => item.Company?.Name ?? "",
                        "Contact" => item.Contact != null ? $"{item.Contact.FirstName} {item.Contact.LastName}" : "",
                        "CreatedAt" => item.CreatedAt.ToString("yyyy-MM-dd"),
                        _ => ""
                    };
                }
                return row;
            }).ToList();

            return new ReportResultDto { Columns = request.Columns, Rows = rows, TotalCount = totalCount, Page = request.Page, PageSize = request.PageSize };
        }

        // ===========================================
        // TICKETS REPORT
        // ===========================================
        private async Task<ReportResultDto> RunTicketsReport(ReportRunRequestDto request)
        {
            var query = _context.Tickets
                .Include(t => t.Contact)
                .Include(t => t.AssignedToUser)
                .AsQueryable();

            if (request.Columns == null || !request.Columns.Any())
            {
                request.Columns = new List<string> { "Subject", "Status", "Priority", "Contact", "AssignedToUser", "CreatedAt" };
            }

            foreach (var filter in request.Filters)
            {
                if (string.IsNullOrWhiteSpace(filter.Value)) continue;

                switch (filter.Field)
                {
                    case "Subject": query = ApplyStringFilter(query, t => t.Subject, filter); break;
                    case "Status": query = ApplyStringFilter(query, t => t.Status, filter); break;
                    case "Priority": query = ApplyStringFilter(query, t => t.Priority, filter); break;
                    case "Contact": query = ApplyStringFilter(query, t => t.Contact.FirstName, filter); break;
                    case "CreatedAt": query = ApplyDateFilter(query, t => t.CreatedAt, filter); break;
                }
            }

            if (request.Sorting != null && !string.IsNullOrWhiteSpace(request.Sorting.Field))
            {
                bool asc = request.Sorting.Direction == "asc";
                switch (request.Sorting.Field)
                {
                    case "Subject": query = asc ? query.OrderBy(t => t.Subject) : query.OrderByDescending(t => t.Subject); break;
                    case "Status": query = asc ? query.OrderBy(t => t.Status) : query.OrderByDescending(t => t.Status); break;
                    case "Priority": query = asc ? query.OrderBy(t => t.Priority) : query.OrderByDescending(t => t.Priority); break;
                    case "CreatedAt": query = asc ? query.OrderBy(t => t.CreatedAt) : query.OrderByDescending(t => t.CreatedAt); break;
                    default: query = asc ? query.OrderBy(t => t.CreatedAt) : query.OrderByDescending(t => t.CreatedAt); break;
                }
            }
            else
            {
                query = query.OrderByDescending(t => t.CreatedAt);
            }

            var totalCount = await query.CountAsync();
            var items = await query
                .Skip((request.Page - 1) * request.PageSize)
                .Take(request.PageSize)
                .ToListAsync();

            var rows = items.Select(item =>
            {
                var row = new Dictionary<string, object>();
                row["Id"] = item.Id;

                foreach (var col in request.Columns)
                {
                    row[col] = col switch
                    {
                        "Subject" => item.Subject,
                        "Status" => item.Status ?? "",
                        "Priority" => item.Priority ?? "",
                        "Contact" => item.Contact != null ? $"{item.Contact.FirstName} {item.Contact.LastName}" : "",
                        "AssignedToUser" => item.AssignedToUser?.FullName ?? "",
                        "CreatedAt" => item.CreatedAt.ToString("yyyy-MM-dd"),
                        _ => ""
                    };
                }
                return row;
            }).ToList();

            return new ReportResultDto { Columns = request.Columns, Rows = rows, TotalCount = totalCount, Page = request.Page, PageSize = request.PageSize };
        }

        // ===========================================
        // PRODUCTS REPORT
        // ===========================================
        private async Task<ReportResultDto> RunProductsReport(ReportRunRequestDto request)
        {
            var query = _context.Products.AsQueryable();

            if (request.Columns == null || !request.Columns.Any())
                request.Columns = new List<string> { "Name", "SKU", "Category", "Price", "Currency", "IsActive", "CreatedAt" };

            foreach (var filter in request.Filters)
            {
                if (string.IsNullOrWhiteSpace(filter.Value)) continue;
                switch (filter.Field)
                {
                    case "Name": query = ApplyStringFilter(query, p => p.Name, filter); break;
                    case "SKU": query = ApplyStringFilter(query, p => p.SKU, filter); break;
                    case "Category": query = ApplyStringFilter(query, p => p.Category, filter); break;
                    case "Currency": query = ApplyStringFilter(query, p => p.Currency, filter); break;
                    case "CreatedAt": query = ApplyDateFilter(query, p => p.CreatedAt, filter); break;
                }
            }

            if (request.Sorting != null && !string.IsNullOrWhiteSpace(request.Sorting.Field))
            {
                bool asc = request.Sorting.Direction == "asc";
                query = request.Sorting.Field switch
                {
                    "Name" => asc ? query.OrderBy(p => p.Name) : query.OrderByDescending(p => p.Name),
                    "Price" => asc ? query.OrderBy(p => p.Price) : query.OrderByDescending(p => p.Price),
                    "Category" => asc ? query.OrderBy(p => p.Category) : query.OrderByDescending(p => p.Category),
                    "CreatedAt" => asc ? query.OrderBy(p => p.CreatedAt) : query.OrderByDescending(p => p.CreatedAt),
                    _ => query.OrderByDescending(p => p.CreatedAt)
                };
            }
            else query = query.OrderByDescending(p => p.CreatedAt);

            var totalCount = await query.CountAsync();
            var items = await query.Skip((request.Page - 1) * request.PageSize).Take(request.PageSize).ToListAsync();

            var rows = items.Select(item =>
            {
                var row = new Dictionary<string, object> { ["Id"] = item.Id };
                foreach (var col in request.Columns)
                    row[col] = col switch
                    {
                        "Name" => item.Name,
                        "SKU" => item.SKU ?? "",
                        "Category" => item.Category ?? "",
                        "Price" => item.Price,
                        "Currency" => item.Currency ?? "USD",
                        "IsActive" => item.IsActive,
                        "CreatedAt" => item.CreatedAt.ToString("yyyy-MM-dd"),
                        _ => ""
                    };
                return row;
            }).ToList();

            return new ReportResultDto { Columns = request.Columns, Rows = rows, TotalCount = totalCount, Page = request.Page, PageSize = request.PageSize };
        }

        // ===========================================
        // CAMPAIGNS REPORT
        // ===========================================
        private async Task<ReportResultDto> RunCampaignsReport(ReportRunRequestDto request)
        {
            var query = _context.MarketingCampaigns.AsQueryable();

            if (request.Columns == null || !request.Columns.Any())
                request.Columns = new List<string> { "Name", "Type", "Status", "RecipientCount", "SentCount", "DeliveredCount", "OpenCount", "CreatedAt" };

            foreach (var filter in request.Filters)
            {
                if (string.IsNullOrWhiteSpace(filter.Value)) continue;
                switch (filter.Field)
                {
                    case "Name": query = ApplyStringFilter(query, c => c.Name, filter); break;
                    case "Type": query = ApplyStringFilter(query, c => c.Type, filter); break;
                    case "Status": query = ApplyStringFilter(query, c => c.Status, filter); break;
                    case "CreatedAt": query = ApplyDateFilter(query, c => c.CreatedAt, filter); break;
                }
            }

            if (request.Sorting != null && !string.IsNullOrWhiteSpace(request.Sorting.Field))
            {
                bool asc = request.Sorting.Direction == "asc";
                query = request.Sorting.Field switch
                {
                    "Name" => asc ? query.OrderBy(c => c.Name) : query.OrderByDescending(c => c.Name),
                    "Status" => asc ? query.OrderBy(c => c.Status) : query.OrderByDescending(c => c.Status),
                    "CreatedAt" => asc ? query.OrderBy(c => c.CreatedAt) : query.OrderByDescending(c => c.CreatedAt),
                    "RecipientCount" => asc ? query.OrderBy(c => c.RecipientCount) : query.OrderByDescending(c => c.RecipientCount),
                    _ => query.OrderByDescending(c => c.CreatedAt)
                };
            }
            else query = query.OrderByDescending(c => c.CreatedAt);

            var totalCount = await query.CountAsync();
            var items = await query.Skip((request.Page - 1) * request.PageSize).Take(request.PageSize).ToListAsync();

            var rows = items.Select(item =>
            {
                var row = new Dictionary<string, object> { ["Id"] = item.Id };
                foreach (var col in request.Columns)
                    row[col] = col switch
                    {
                        "Name" => item.Name,
                        "Type" => item.Type ?? "",
                        "Status" => item.Status ?? "",
                        "RecipientCount" => item.RecipientCount,
                        "SentCount" => item.SentCount,
                        "DeliveredCount" => item.DeliveredCount,
                        "OpenCount" => item.OpenCount,
                        "CreatedAt" => item.CreatedAt.ToString("yyyy-MM-dd"),
                        _ => ""
                    };
                return row;
            }).ToList();

            return new ReportResultDto { Columns = request.Columns, Rows = rows, TotalCount = totalCount, Page = request.Page, PageSize = request.PageSize };
        }

        // ===========================================
        // PAYMENTS REPORT
        // ===========================================
        private async Task<ReportResultDto> RunPaymentsReport(ReportRunRequestDto request)
        {
            var query = _context.Payments.Include(p => p.Invoice).ThenInclude(i => i.Company).AsQueryable();

            if (request.Columns == null || !request.Columns.Any())
                request.Columns = new List<string> { "Amount", "PaymentMethod", "ReferenceNumber", "Company", "PaymentDate", "CreatedAt" };

            foreach (var filter in request.Filters)
            {
                if (string.IsNullOrWhiteSpace(filter.Value)) continue;
                switch (filter.Field)
                {
                    case "PaymentMethod": query = ApplyStringFilter(query, p => p.PaymentMethod, filter); break;
                    case "ReferenceNumber": query = ApplyStringFilter(query, p => p.ReferenceNumber, filter); break;
                    case "Amount": query = ApplyNumberFilter(query, p => p.Amount, filter); break;
                    case "PaymentDate": query = ApplyDateFilter(query, p => p.PaymentDate, filter); break;
                    case "CreatedAt": query = ApplyDateFilter(query, p => p.CreatedAt, filter); break;
                }
            }

            if (request.Sorting != null && !string.IsNullOrWhiteSpace(request.Sorting.Field))
            {
                bool asc = request.Sorting.Direction == "asc";
                query = request.Sorting.Field switch
                {
                    "Amount" => asc ? query.OrderBy(p => p.Amount) : query.OrderByDescending(p => p.Amount),
                    "PaymentDate" => asc ? query.OrderBy(p => p.PaymentDate) : query.OrderByDescending(p => p.PaymentDate),
                    "CreatedAt" => asc ? query.OrderBy(p => p.CreatedAt) : query.OrderByDescending(p => p.CreatedAt),
                    _ => query.OrderByDescending(p => p.CreatedAt)
                };
            }
            else query = query.OrderByDescending(p => p.CreatedAt);

            var totalCount = await query.CountAsync();
            var items = await query.Skip((request.Page - 1) * request.PageSize).Take(request.PageSize).ToListAsync();

            var rows = items.Select(item =>
            {
                var row = new Dictionary<string, object> { ["Id"] = item.Id };
                foreach (var col in request.Columns)
                    row[col] = col switch
                    {
                        "Amount" => item.Amount,
                        "PaymentMethod" => item.PaymentMethod ?? "",
                        "ReferenceNumber" => item.ReferenceNumber ?? "",
                        "Company" => item.Invoice?.Company?.Name ?? "",
                        "PaymentDate" => item.PaymentDate.ToString("yyyy-MM-dd"),
                        "CreatedAt" => item.CreatedAt.ToString("yyyy-MM-dd"),
                        _ => ""
                    };
                return row;
            }).ToList();

            return new ReportResultDto { Columns = request.Columns, Rows = rows, TotalCount = totalCount, Page = request.Page, PageSize = request.PageSize };
        }

        // ===========================================
        // SUBSCRIPTIONS REPORT
        // ===========================================
        private async Task<ReportResultDto> RunSubscriptionsReport(ReportRunRequestDto request)
        {
            var query = _context.Subscriptions
                .Include(s => s.Contact)
                .Include(s => s.Company)
                .Include(s => s.Product)
                .AsQueryable();

            if (request.Columns == null || !request.Columns.Any())
                request.Columns = new List<string> { "Status", "BillingFrequency", "Price", "StartDate", "EndDate", "Company", "Contact", "CreatedAt" };

            foreach (var filter in request.Filters)
            {
                if (string.IsNullOrWhiteSpace(filter.Value)) continue;
                switch (filter.Field)
                {
                    case "Status": query = ApplyStringFilter(query, s => s.Status, filter); break;
                    case "BillingFrequency": query = ApplyStringFilter(query, s => s.BillingFrequency, filter); break;
                    case "Price": query = ApplyNumberFilter(query, s => s.Price, filter); break;
                    case "CreatedAt": query = ApplyDateFilter(query, s => s.CreatedAt, filter); break;
                }
            }

            if (request.Sorting != null && !string.IsNullOrWhiteSpace(request.Sorting.Field))
            {
                bool asc = request.Sorting.Direction == "asc";
                query = request.Sorting.Field switch
                {
                    "Status" => asc ? query.OrderBy(s => s.Status) : query.OrderByDescending(s => s.Status),
                    "Price" => asc ? query.OrderBy(s => s.Price) : query.OrderByDescending(s => s.Price),
                    "StartDate" => asc ? query.OrderBy(s => s.StartDate) : query.OrderByDescending(s => s.StartDate),
                    "CreatedAt" => asc ? query.OrderBy(s => s.CreatedAt) : query.OrderByDescending(s => s.CreatedAt),
                    _ => query.OrderByDescending(s => s.CreatedAt)
                };
            }
            else query = query.OrderByDescending(s => s.CreatedAt);

            var totalCount = await query.CountAsync();
            var items = await query.Skip((request.Page - 1) * request.PageSize).Take(request.PageSize).ToListAsync();

            var rows = items.Select(item =>
            {
                var row = new Dictionary<string, object> { ["Id"] = item.Id };
                foreach (var col in request.Columns)
                    row[col] = col switch
                    {
                        "Status" => item.Status ?? "",
                        "BillingFrequency" => item.BillingFrequency ?? "",
                        "Price" => item.Price,
                        "StartDate" => item.StartDate.ToString("yyyy-MM-dd"),
                        "EndDate" => item.EndDate?.ToString("yyyy-MM-dd") ?? "Ongoing",
                        "Company" => item.Company?.Name ?? "",
                        "Contact" => item.Contact != null ? $"{item.Contact.FirstName} {item.Contact.LastName}" : "",
                        "Product" => item.Product?.Name ?? "",
                        "CreatedAt" => item.CreatedAt.ToString("yyyy-MM-dd"),
                        _ => ""
                    };
                return row;
            }).ToList();

            return new ReportResultDto { Columns = request.Columns, Rows = rows, TotalCount = totalCount, Page = request.Page, PageSize = request.PageSize };
        }

        // ===========================================
        // USERS REPORT
        // ===========================================
        private async Task<ReportResultDto> RunUsersReport(ReportRunRequestDto request)
        {
            var query = _context.Users.AsQueryable();

            if (request.Columns == null || !request.Columns.Any())
                request.Columns = new List<string> { "FullName", "Email", "Role", "IsActive", "LastLogin", "CreatedAt" };

            foreach (var filter in request.Filters)
            {
                if (string.IsNullOrWhiteSpace(filter.Value)) continue;
                switch (filter.Field)
                {
                    case "FullName": query = ApplyStringFilter(query, u => u.FullName, filter); break;
                    case "Email": query = ApplyStringFilter(query, u => u.Email, filter); break;
                    case "Role": query = ApplyStringFilter(query, u => u.Role, filter); break;
                    case "CreatedAt": query = ApplyDateFilter(query, u => u.CreatedAt, filter); break;
                }
            }

            if (request.Sorting != null && !string.IsNullOrWhiteSpace(request.Sorting.Field))
            {
                bool asc = request.Sorting.Direction == "asc";
                query = request.Sorting.Field switch
                {
                    "FullName" => asc ? query.OrderBy(u => u.FullName) : query.OrderByDescending(u => u.FullName),
                    "Email" => asc ? query.OrderBy(u => u.Email) : query.OrderByDescending(u => u.Email),
                    "Role" => asc ? query.OrderBy(u => u.Role) : query.OrderByDescending(u => u.Role),
                    "CreatedAt" => asc ? query.OrderBy(u => u.CreatedAt) : query.OrderByDescending(u => u.CreatedAt),
                    _ => query.OrderByDescending(u => u.CreatedAt)
                };
            }
            else query = query.OrderByDescending(u => u.CreatedAt);

            var totalCount = await query.CountAsync();
            var items = await query.Skip((request.Page - 1) * request.PageSize).Take(request.PageSize).ToListAsync();

            var rows = items.Select(item =>
            {
                var row = new Dictionary<string, object> { ["Id"] = item.Id };
                foreach (var col in request.Columns)
                    row[col] = col switch
                    {
                        "FullName" => item.FullName,
                        "Email" => item.Email,
                        "Role" => item.Role ?? "",
                        "IsActive" => item.IsActive,
                        "LastLogin" => item.LastLogin?.ToString("yyyy-MM-dd HH:mm") ?? "Never",
                        "CreatedAt" => item.CreatedAt.ToString("yyyy-MM-dd"),
                        _ => ""
                    };
                return row;
            }).ToList();

            return new ReportResultDto { Columns = request.Columns, Rows = rows, TotalCount = totalCount, Page = request.Page, PageSize = request.PageSize };
        }

        // ===========================================
        // HELPERS
        // ===========================================



        // Correct implementation using Expression Trees to support EF Core translation:
        private IQueryable<T> ApplyStringFilter<T>(IQueryable<T> query, Expression<Func<T, string?>> propertySelector, ReportFilterDto filter)
        {
            var parameter = propertySelector.Parameters[0];
            var member = propertySelector.Body;
            
            // Handle null propagation ??
            // EF Core typically handles `c.FirstName` fine.
            
            var value = Expression.Constant(filter.Value);
            Expression body = null;

            switch (filter.Operator)
            {
                case "contains":
                    var containsMethod = typeof(string).GetMethods()
                        .First(m => m.Name == "Contains" && m.GetParameters().Length == 1 && m.GetParameters()[0].ParameterType == typeof(string));
                    body = Expression.Call(member, containsMethod, value);
                    break;
                case "starts_with":
                     var startsWithMethod = typeof(string).GetMethods()
                        .First(m => m.Name == "StartsWith" && m.GetParameters().Length == 1 && m.GetParameters()[0].ParameterType == typeof(string));
                    body = Expression.Call(member, startsWithMethod, value);
                    break;
                case "equals":
                default:
                    body = Expression.Equal(member, value);
                    break;
            }

            var predicate = Expression.Lambda<Func<T, bool>>(body, parameter);
            return query.Where(predicate);
        }

        private IQueryable<T> ApplyNumberFilter<T>(IQueryable<T> query, Expression<Func<T, decimal>> propertySelector, ReportFilterDto filter)
        {
             if (!decimal.TryParse(filter.Value, out var val)) return query;

             var parameter = propertySelector.Parameters[0];
             var member = propertySelector.Body;
             var value = Expression.Constant(val);
             Expression body;

             switch (filter.Operator)
             {
                 case "greater_than": body = Expression.GreaterThan(member, value); break;
                 case "less_than": body = Expression.LessThan(member, value); break;
                 default: body = Expression.Equal(member, value); break;
             }

             return query.Where(Expression.Lambda<Func<T, bool>>(body, parameter));
        }

        // Overload for Int if needed? Or just double/decimal
        private IQueryable<T> ApplyNumberFilter<T>(IQueryable<T> query, Expression<Func<T, int>> propertySelector, ReportFilterDto filter)
        {
             if (!int.TryParse(filter.Value, out var val)) return query;

             var parameter = propertySelector.Parameters[0];
             var member = propertySelector.Body;
             var value = Expression.Constant(val);
             Expression body;
             
             switch (filter.Operator)
             {
                 case "greater_than": body = Expression.GreaterThan(member, value); break;
                 case "less_than": body = Expression.LessThan(member, value); break;
                 default: body = Expression.Equal(member, value); break;
             }
             return query.Where(Expression.Lambda<Func<T, bool>>(body, parameter));
        }

        private IQueryable<T> ApplyNumberFilter<T>(IQueryable<T> query, Expression<Func<T, double>> propertySelector, ReportFilterDto filter)
        {
             if (!double.TryParse(filter.Value, out var val)) return query;

             var parameter = propertySelector.Parameters[0];
             var member = propertySelector.Body;
             var value = Expression.Constant(val);
             Expression body;
             
             switch (filter.Operator)
             {
                 case "greater_than": body = Expression.GreaterThan(member, value); break;
                 case "less_than": body = Expression.LessThan(member, value); break;
                 default: body = Expression.Equal(member, value); break;
             }
             return query.Where(Expression.Lambda<Func<T, bool>>(body, parameter));
        }

        private IQueryable<T> ApplyDateFilter<T>(IQueryable<T> query, Expression<Func<T, DateTime>> propertySelector, ReportFilterDto filter)
        {
             if (!DateTime.TryParse(filter.Value, out var val)) return query;
             // Ensure UTC if needed
             // val = DateTime.SpecifyKind(val, DateTimeKind.Utc);

             var parameter = propertySelector.Parameters[0];
             var member = propertySelector.Body;
             var value = Expression.Constant(val);
             Expression body;
             
             switch (filter.Operator)
             {
                 case "greater_than": body = Expression.GreaterThan(member, value); break;
                 case "less_than": body = Expression.LessThan(member, value); break;
                 default: body = Expression.Equal(member, value); break; // Date equality is fuzzy usually, but stick to exact for now
             }
             return query.Where(Expression.Lambda<Func<T, bool>>(body, parameter));
        }
        
        // Helper to map SavedReport to DTO
        private static SavedReportDto MapToDto(SavedReport r)
        {
            return new SavedReportDto
            {
                Id = r.Id,
                Name = r.Name,
                Description = r.Description,
                Category = r.Category,
                ReportType = r.ReportType,
                Columns = r.Columns,
                Filters = r.Filters,
                Sorting = r.Sorting,
                IsPublic = r.IsPublic,
                CreatedByUserId = r.CreatedByUserId,
                CreatedAt = r.CreatedAt,
                LastRunAt = r.LastRunAt
            };
        }
    }
}

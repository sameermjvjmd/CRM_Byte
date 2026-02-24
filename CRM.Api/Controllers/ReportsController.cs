using Microsoft.AspNetCore.Authorization;
#nullable disable
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CRM.Api.Data;
using CRM.Api.Models;
using CRM.Api.Models.Marketing;
using CRM.Api.Models.Reporting;
using CRM.Api.DTOs.Reporting;
using CRM.Api.Services.Reporting;
using System.Security.Claims;
using System.Text;

namespace CRM.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ReportsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<ReportsController> _logger;
        private readonly IReportBuilderService _reportService;
        private readonly IPdfExportService _pdfExportService;
        private readonly IExcelExportService _excelExportService;

        public ReportsController(
            ApplicationDbContext context, 
            ILogger<ReportsController> logger, 
            IReportBuilderService reportService,
            IPdfExportService pdfExportService,
            IExcelExportService excelExportService)
        {
            _context = context;
            _logger = logger;
            _reportService = reportService;
            _pdfExportService = pdfExportService;
            _excelExportService = excelExportService;
        }

        private int GetUserId()
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(userIdStr, out int uid) ? uid : 0;
        }

        // =============================================
        // PIPELINE REPORTS
        // =============================================

        [HttpGet("pipeline")]
        public async Task<ActionResult<object>> GetPipelineReport()
        {
            var data = await _context.Opportunities
                .GroupBy(o => o.Stage)
                .Select(g => new { 
                    Stage = g.Key, 
                    Count = g.Count(), 
                    TotalValue = g.Sum(o => o.Amount)
                })
                .ToListAsync();
            return data;
        }

        [HttpGet("pipeline/summary")]
        public async Task<ActionResult<object>> GetPipelineSummary()
        {
            var opportunities = await _context.Opportunities.ToListAsync();
            
            var openDeals = opportunities.Where(o => o.Stage != "Closed Won" && o.Stage != "Closed Lost");
            var closedWon = opportunities.Where(o => o.Stage == "Closed Won");
            var closedLost = opportunities.Where(o => o.Stage == "Closed Lost");

            return Ok(new
            {
                TotalDeals = opportunities.Count,
                OpenDeals = openDeals.Count(),
                WonDeals = closedWon.Count(),
                LostDeals = closedLost.Count(),
                
                TotalPipelineValue = openDeals.Sum(o => o.Amount),
                WeightedPipelineValue = openDeals.Sum(o => o.Amount * (decimal)(o.Probability / 100.0)),
                WonValue = closedWon.Sum(o => o.Amount),
                LostValue = closedLost.Sum(o => o.Amount),
                
                WinRate = closedWon.Count() + closedLost.Count() > 0
                    ? (double)closedWon.Count() / (closedWon.Count() + closedLost.Count()) * 100
                    : 0,
                AverageDealSize = closedWon.Any() ? closedWon.Average(o => o.Amount) : 0,
                
                ByStage = opportunities.GroupBy(o => o.Stage).Select(g => new {
                    Stage = g.Key,
                    Count = g.Count(),
                    Value = g.Sum(o => o.Amount)
                }).ToList()
            });
        }

        // =============================================
        // ACTIVITY REPORTS
        // =============================================

        [HttpGet("activities")]
        public async Task<ActionResult<object>> GetActivityReport()
        {
            var data = await _context.Activities
                .GroupBy(a => a.Type)
                .Select(g => new { 
                    Type = g.Key, 
                    Count = g.Count(),
                    Completed = g.Count(a => a.IsCompleted)
                })
                .ToListAsync();
            return data;
        }

        [HttpGet("activities/summary")]
        public async Task<ActionResult<object>> GetActivitySummary(
            [FromQuery] DateTime? startDate,
            [FromQuery] DateTime? endDate)
        {
            var start = startDate ?? DateTime.UtcNow.AddMonths(-1);
            var end = endDate ?? DateTime.UtcNow;

            var activities = await _context.Activities
                .Where(a => a.StartTime >= start && a.StartTime <= end)
                .ToListAsync();

            return Ok(new
            {
                TotalActivities = activities.Count,
                Completed = activities.Count(a => a.IsCompleted),
                Pending = activities.Count(a => !a.IsCompleted),
                Overdue = activities.Count(a => !a.IsCompleted && a.EndTime < DateTime.UtcNow),
                CompletionRate = activities.Any() 
                    ? (double)activities.Count(a => a.IsCompleted) / activities.Count * 100 
                    : 0,
                ByType = activities.GroupBy(a => a.Type).Select(g => new {
                    Type = g.Key,
                    Count = g.Count(),
                    Completed = g.Count(a => a.IsCompleted)
                }).ToList(),
                ByCategory = activities
                    .Where(a => !string.IsNullOrWhiteSpace(a.Category))
                    .GroupBy(a => a.Category)
                    .Select(g => new {
                        Category = g.Key,
                        Count = g.Count()
                    }).ToList()
            });
        }

        // =============================================
        // CONTACT REPORTS
        // =============================================

        [HttpGet("contacts")]
        public async Task<ActionResult<object>> GetContactsReport()
        {
            var contacts = await _context.Contacts.Include(c => c.Company).ToListAsync();
            
            return Ok(new
            {
                TotalContacts = contacts.Count,
                WithEmail = contacts.Count(c => !string.IsNullOrWhiteSpace(c.Email)),
                WithPhone = contacts.Count(c => !string.IsNullOrWhiteSpace(c.Phone)),
                WithCompany = contacts.Count(c => c.CompanyId.HasValue),
                
                ByStatus = contacts.GroupBy(c => c.Status ?? "Active").Select(g => new {
                    Status = g.Key,
                    Count = g.Count()
                }).ToList(),
                
                BySource = contacts
                    .Where(c => !string.IsNullOrWhiteSpace(c.ContactSource))
                    .GroupBy(c => c.ContactSource)
                    .Select(g => new { Source = g.Key, Count = g.Count() })
                    .ToList(),
                    
                TopCompanies = contacts
                    .Where(c => c.Company != null)
                    .GroupBy(c => c.Company!.Name)
                    .Select(g => new { Company = g.Key, Count = g.Count() })
                    .OrderByDescending(x => x.Count)
                    .Take(10)
                    .ToList()
            });
        }

        [HttpGet("contacts/growth")]
        public async Task<ActionResult<object>> GetContactsGrowth([FromQuery] int months = 6)
        {
            var startDate = DateTime.UtcNow.AddMonths(-months);
            var data = await _context.Contacts
                .Where(c => c.CreatedAt >= startDate)
                .GroupBy(c => new { c.CreatedAt.Year, c.CreatedAt.Month })
                .Select(g => new { 
                    Year = g.Key.Year, 
                    Month = g.Key.Month, 
                    Count = g.Count() 
                })
                .OrderBy(x => x.Year).ThenBy(x => x.Month)
                .ToListAsync();
            return data;
        }

        [HttpGet("contacts/list")]
        public async Task<ActionResult<object>> GetContactsList(
            [FromQuery] string? status,
            [FromQuery] int? companyId,
            [FromQuery] string? sortBy = "lastName",
            [FromQuery] string? sortOrder = "asc")
        {
            var query = _context.Contacts.Include(c => c.Company).AsQueryable();

            if (!string.IsNullOrWhiteSpace(status))
                query = query.Where(c => c.Status == status);

            if (companyId.HasValue)
                query = query.Where(c => c.CompanyId == companyId);

            query = sortBy?.ToLower() switch
            {
                "firstname" => sortOrder == "desc" ? query.OrderByDescending(c => c.FirstName) : query.OrderBy(c => c.FirstName),
                "email" => sortOrder == "desc" ? query.OrderByDescending(c => c.Email) : query.OrderBy(c => c.Email),
                "company" => sortOrder == "desc" ? query.OrderByDescending(c => c.Company!.Name) : query.OrderBy(c => c.Company!.Name),
                _ => sortOrder == "desc" ? query.OrderByDescending(c => c.LastName) : query.OrderBy(c => c.LastName)
            };

            var contacts = await query
                .Select(c => new {
                    c.Id,
                    c.FirstName,
                    c.LastName,
                    c.Email,
                    c.Phone,
                    c.JobTitle,
                    c.Status,
                    Company = c.Company != null ? c.Company.Name : null,
                    c.CreatedAt
                })
                .ToListAsync();

            return Ok(contacts);
        }

        // =============================================
        // COMPANY REPORTS
        // =============================================

        [HttpGet("companies")]
        public async Task<ActionResult<object>> GetCompaniesReport()
        {
            var companies = await _context.Companies
                .Include(c => c.Contacts)
                .Include(c => c.Opportunities)
                .ToListAsync();

            return Ok(new
            {
                TotalCompanies = companies.Count,
                WithContacts = companies.Count(c => c.Contacts != null && c.Contacts.Any()),
                WithOpportunities = companies.Count(c => c.Opportunities != null && c.Opportunities.Any()),
                
                TotalContactsAtCompanies = companies.Sum(c => c.Contacts?.Count ?? 0),
                TotalOpportunityValue = companies.Sum(c => c.Opportunities?.Sum(o => o.Amount) ?? 0),
                
                ByIndustry = companies
                    .Where(c => !string.IsNullOrWhiteSpace(c.Industry))
                    .GroupBy(c => c.Industry)
                    .Select(g => new { Industry = g.Key, Count = g.Count() })
                    .OrderByDescending(x => x.Count)
                    .ToList(),
                    
                TopByContacts = companies
                    .Where(c => c.Contacts != null)
                    .OrderByDescending(c => c.Contacts!.Count)
                    .Take(10)
                    .Select(c => new { c.Name, ContactCount = c.Contacts!.Count })
                    .ToList(),
                    
                TopByRevenue = companies
                    .Where(c => c.Opportunities != null && c.Opportunities.Any(o => o.Stage == "Closed Won"))
                    .OrderByDescending(c => c.Opportunities!.Where(o => o.Stage == "Closed Won").Sum(o => o.Amount))
                    .Take(10)
                    .Select(c => new { 
                        c.Name, 
                        Revenue = c.Opportunities!.Where(o => o.Stage == "Closed Won").Sum(o => o.Amount)
                    })
                    .ToList()
            });
        }

        // =============================================
        // OPPORTUNITY REPORTS
        // =============================================

        [HttpGet("opportunities")]
        public async Task<ActionResult<object>> GetOpportunitiesReport()
        {
            var opportunities = await _context.Opportunities
                .Include(o => o.Contact)
                .Include(o => o.Company)
                .ToListAsync();

            var thirtyDaysAgo = DateTime.UtcNow.AddDays(-30);

            return Ok(new
            {
                TotalOpportunities = opportunities.Count,
                Open = opportunities.Count(o => o.Stage != "Closed Won" && o.Stage != "Closed Lost"),
                Won = opportunities.Count(o => o.Stage == "Closed Won"),
                Lost = opportunities.Count(o => o.Stage == "Closed Lost"),
                
                TotalValue = opportunities.Sum(o => o.Amount),
                AverageValue = opportunities.Any() ? opportunities.Average(o => o.Amount) : 0,
                
                WonLast30Days = opportunities.Count(o => o.Stage == "Closed Won" && o.ActualCloseDate >= thirtyDaysAgo),
                WonValueLast30Days = opportunities
                    .Where(o => o.Stage == "Closed Won" && o.ActualCloseDate >= thirtyDaysAgo)
                    .Sum(o => o.Amount),

                BySource = opportunities
                    .Where(o => !string.IsNullOrWhiteSpace(o.Source))
                    .GroupBy(o => o.Source)
                    .Select(g => new { 
                        Source = g.Key, 
                        Count = g.Count(),
                        Value = g.Sum(o => o.Amount),
                        Won = g.Count(o => o.Stage == "Closed Won")
                    })
                    .ToList(),

                ByType = opportunities
                    .Where(o => !string.IsNullOrWhiteSpace(o.Type))
                    .GroupBy(o => o.Type)
                    .Select(g => new { 
                        Type = g.Key, 
                        Count = g.Count(),
                        Value = g.Sum(o => o.Amount)
                    })
                    .ToList()
            });
        }

        [HttpGet("opportunities/forecast")]
        public async Task<ActionResult<object>> GetForecast()
        {
            var opportunities = await _context.Opportunities
                .Where(o => o.Stage != "Closed Won" && o.Stage != "Closed Lost")
                .ToListAsync();

            var thisMonth = DateTime.UtcNow;
            var nextMonth = thisMonth.AddMonths(1);
            var nextQuarter = thisMonth.AddMonths(3);

            return Ok(new
            {
                ThisMonth = new {
                    Count = opportunities.Count(o => o.ExpectedCloseDate.Month == thisMonth.Month && o.ExpectedCloseDate.Year == thisMonth.Year),
                    Value = opportunities.Where(o => o.ExpectedCloseDate.Month == thisMonth.Month && o.ExpectedCloseDate.Year == thisMonth.Year).Sum(o => o.Amount),
                    Weighted = opportunities.Where(o => o.ExpectedCloseDate.Month == thisMonth.Month && o.ExpectedCloseDate.Year == thisMonth.Year).Sum(o => o.WeightedValue)
                },
                NextMonth = new {
                    Count = opportunities.Count(o => o.ExpectedCloseDate.Month == nextMonth.Month && o.ExpectedCloseDate.Year == nextMonth.Year),
                    Value = opportunities.Where(o => o.ExpectedCloseDate.Month == nextMonth.Month && o.ExpectedCloseDate.Year == nextMonth.Year).Sum(o => o.Amount),
                    Weighted = opportunities.Where(o => o.ExpectedCloseDate.Month == nextMonth.Month && o.ExpectedCloseDate.Year == nextMonth.Year).Sum(o => o.WeightedValue)
                },
                NextQuarter = new {
                    Count = opportunities.Count(o => o.ExpectedCloseDate <= nextQuarter),
                    Value = opportunities.Where(o => o.ExpectedCloseDate <= nextQuarter).Sum(o => o.Amount),
                    Weighted = opportunities.Where(o => o.ExpectedCloseDate <= nextQuarter).Sum(o => o.WeightedValue)
                },
                ByForecastCategory = opportunities
                    .GroupBy(o => o.ForecastCategory ?? "Pipeline")
                    .Select(g => new {
                        Category = g.Key,
                        Count = g.Count(),
                        Value = g.Sum(o => o.Amount)
                    })
                    .ToList()
            });
        }

        [HttpGet("opportunities/win-loss-analysis")]
        public async Task<ActionResult<object>> GetWinLossAnalysis([FromQuery] string timeRange = "all")
        {
            DateTime? startDate = timeRange?.ToLower() switch
            {
                "30days" => DateTime.UtcNow.AddDays(-30),
                "90days" => DateTime.UtcNow.AddDays(-90),
                "year" => DateTime.UtcNow.AddYears(-1),
                _ => null
            };

            var query = _context.Opportunities
                .Include(o => o.StageHistory)
                .Where(o => o.Stage == "Closed Won" || o.Stage == "Closed Lost");

            if (startDate.HasValue)
            {
                query = query.Where(o => o.ActualCloseDate >= startDate);
            }

            var closedDeals = await query.ToListAsync();

            // Stats Calculations
            var wonDeals = closedDeals.Where(o => o.Stage == "Closed Won").ToList();
            var lostDeals = closedDeals.Where(o => o.Stage == "Closed Lost").ToList();

            var stats = new
            {
                totalOpportunities = closedDeals.Count,
                wonCount = wonDeals.Count,
                lostCount = lostDeals.Count,
                winRate = closedDeals.Count > 0 ? (double)wonDeals.Count / closedDeals.Count * 100 : 0,
                totalWonValue = wonDeals.Sum(o => o.Amount),
                totalLostValue = lostDeals.Sum(o => o.Amount),
                avgWonValue = wonDeals.Count > 0 ? wonDeals.Average(o => o.Amount) : 0,
                avgLostValue = lostDeals.Count > 0 ? lostDeals.Average(o => o.Amount) : 0,
                avgDaysToWin = wonDeals.Count > 0 ? wonDeals.Average(o => o.TotalDaysToClose > 0 ? o.TotalDaysToClose : (o.ActualCloseDate.HasValue ? (o.ActualCloseDate.Value - o.CreatedAt).Days : 0)) : 0,
                avgDaysToLose = lostDeals.Count > 0 ? lostDeals.Average(o => o.TotalDaysToClose > 0 ? o.TotalDaysToClose : (o.ActualCloseDate.HasValue ? (o.ActualCloseDate.Value - o.CreatedAt).Days : 0)) : 0
            };

            // Win Reasons
            var winReasons = wonDeals
                .Where(o => !string.IsNullOrEmpty(o.WinReason))
                .GroupBy(o => o.WinReason)
                .Select(g => new {
                    reason = g.Key,
                    count = g.Count(),
                    percentage = (double)g.Count() / wonDeals.Count * 100,
                    totalValue = g.Sum(o => o.Amount)
                })
                .OrderByDescending(x => x.count)
                .ToList();

            // Loss Reasons
            var lossReasons = lostDeals
                .Where(o => !string.IsNullOrEmpty(o.LostReason))
                .GroupBy(o => o.LostReason)
                .Select(g => new {
                    reason = g.Key,
                    count = g.Count(),
                    percentage = (double)g.Count() / lostDeals.Count * 100,
                    totalValue = g.Sum(o => o.Amount)
                })
                .OrderByDescending(x => x.count)
                .ToList();

            // Competitor Analysis
            var competitorAnalysis = closedDeals
                .Where(o => !string.IsNullOrEmpty(o.PrimaryCompetitor))
                .GroupBy(o => o.PrimaryCompetitor)
                .Select(g => new {
                    competitor = g.Key,
                    wonAgainst = g.Count(x => x.Stage == "Closed Won"),
                    lostAgainst = g.Count(x => x.Stage == "Closed Lost"),
                    winRate = g.Any() ? (double)g.Count(x => x.Stage == "Closed Won") / g.Count() * 100 : 0
                })
                .OrderByDescending(x => x.lostAgainst + x.wonAgainst)
                .ToList();

            // Stage Analysis (Last stage before close)
            // Logic: Determine from which stage each deal was closed.
            // Since we don't have a direct "ClosedFromStage" field, we check StageHistory.
            // If unavailable, we can't reliably report this. For now return empty.
            var stageAnalysis = new List<object>();

            return Ok(new
            {
                stats,
                winReasons,
                lossReasons,
                competitorAnalysis,
                stageAnalysis
            });
        }

        [HttpGet("opportunities/velocity")]
        public async Task<ActionResult<object>> GetVelocityStats()
        {
            var wonDeals = await _context.Opportunities
                .Where(o => o.Stage == "Closed Won")
                .ToListAsync();
            
            var thirtyDaysAgo = DateTime.UtcNow.AddDays(-30);
            var wonLast30 = wonDeals.Where(o => o.ActualCloseDate >= thirtyDaysAgo).ToList();
            var allClosedLast30 = await _context.Opportunities
                .Where(o => (o.Stage == "Closed Won" || o.Stage == "Closed Lost") && o.ActualCloseDate >= thirtyDaysAgo)
                .CountAsync();

            double avgSalesCycle = 0;
            if (wonDeals.Any())
            {
                avgSalesCycle = wonDeals.Average(o => {
                    if (o.TotalDaysToClose > 0) return o.TotalDaysToClose;
                    if (o.ActualCloseDate.HasValue) return (o.ActualCloseDate.Value - o.CreatedAt).TotalDays;
                    return 0;
                });
            }

            return Ok(new
            {
                avgSalesCycle,
                dealsClosed30Days = wonLast30.Count,
                revenueClosed30Days = wonLast30.Sum(o => o.Amount),
                winRate30Days = allClosedLast30 > 0 ? (double)wonLast30.Count / allClosedLast30 * 100 : 0
            });
        }

        [HttpGet("opportunities/stage-velocity")]
        public async Task<ActionResult<IEnumerable<object>>> GetStageVelocity()
        {
            var history = await _context.StageHistories
                .Where(h => h.DaysInPreviousStage > 0)
                .GroupBy(h => h.FromStage)
                .Select(g => new {
                    Stage = g.Key,
                    AvgDays = g.Average(h => h.DaysInPreviousStage),
                    Count = g.Count(),
                    MinDays = g.Min(h => h.DaysInPreviousStage),
                    MaxDays = g.Max(h => h.DaysInPreviousStage)
                })
                .ToListAsync();
            
            var result = history.Select(h => new {
                stage = h.Stage ?? "New",
                avgDaysInStage = h.AvgDays,
                count = h.Count,
                minDays = h.MinDays,
                maxDays = h.MaxDays
            }).ToList();

            return Ok(result);
        }

        [HttpGet("opportunities/velocity-trends")]
        public async Task<ActionResult<IEnumerable<object>>> GetVelocityTrends()
        {
             var trends = await _context.Opportunities
                .Where(o => o.Stage == "Closed Won" && o.ActualCloseDate.HasValue)
                .ToListAsync(); 
                
             var grouped = trends
                .GroupBy(o => new { o.ActualCloseDate.Value.Year, o.ActualCloseDate.Value.Month })
                .Select(g => new {
                    Period = $"{g.Key.Month}/{g.Key.Year}",
                    AvgDays = g.Average(o => o.TotalDaysToClose > 0 ? o.TotalDaysToClose : (o.ActualCloseDate.Value - o.CreatedAt).TotalDays),
                    DealsCount = g.Count(),
                    SortDate = new DateTime(g.Key.Year, g.Key.Month, 1)
                })
                .OrderByDescending(x => x.SortDate)
                .Take(12)
                .OrderBy(x => x.SortDate)
                .Select(x => new {
                    period = x.Period,
                    avgDays = x.AvgDays,
                    dealsCount = x.DealsCount
                })
                .ToList();

            return Ok(grouped);
        }

        [HttpGet("opportunities/leaderboard")]
        public async Task<ActionResult<IEnumerable<object>>> GetLeaderboard()
        {
            var opportunities = await _context.Opportunities.ToListAsync();

            var leaderboard = opportunities
                .GroupBy(o => string.IsNullOrWhiteSpace(o.Owner) ? "Unassigned" : o.Owner)
                .Select(g => {
                     var won = g.Where(o => o.Stage == "Closed Won").ToList();
                     var lost = g.Where(o => o.Stage == "Closed Lost").ToList();
                     var open = g.Where(o => o.Stage != "Closed Won" && o.Stage != "Closed Lost").ToList();
                     var closedCount = won.Count + lost.Count;

                     return new {
                        owner = g.Key,
                        totalDeals = g.Count(),
                        wonDeals = won.Count,
                        lostDeals = lost.Count,
                        openDeals = open.Count,
                        wonValue = won.Sum(o => o.Amount),
                        pipelineValue = open.Sum(o => o.Amount),
                        winRate = closedCount > 0 ? (double)won.Count / closedCount * 100 : 0
                     };
                })
                .OrderByDescending(x => x.wonValue)
                .ToList();

            return Ok(leaderboard);
        }

        // =============================================
        // MARKETING REPORTS
        // =============================================

        [HttpGet("marketing")]
        public async Task<ActionResult<object>> GetMarketingReport()
        {
            var campaigns = await _context.MarketingCampaigns.ToListAsync();
            var lists = await _context.MarketingLists.Include(l => l.Members).ToListAsync();

            return Ok(new
            {
                TotalCampaigns = campaigns.Count,
                ActiveCampaigns = campaigns.Count(c => c.Status == "Active"),
                CompletedCampaigns = campaigns.Count(c => c.Status == "Completed"),
                
                TotalEmailsSent = campaigns.Sum(c => c.SentCount),
                TotalOpens = campaigns.Sum(c => c.UniqueOpenCount),
                TotalClicks = campaigns.Sum(c => c.UniqueClickCount),
                TotalBounces = campaigns.Sum(c => c.BounceCount),
                TotalUnsubscribes = campaigns.Sum(c => c.UnsubscribeCount),
                
                AvgOpenRate = campaigns.Any(c => c.SentCount > 0)
                    ? campaigns.Where(c => c.SentCount > 0).Average(c => (double)c.UniqueOpenCount / c.SentCount * 100)
                    : 0,
                AvgClickRate = campaigns.Any(c => c.SentCount > 0)
                    ? campaigns.Where(c => c.SentCount > 0).Average(c => (double)c.UniqueClickCount / c.SentCount * 100)
                    : 0,
                    
                TotalBudget = campaigns.Sum(c => c.Budget ?? 0),
                TotalRevenue = campaigns.Sum(c => c.Revenue ?? 0),
                ROI = campaigns.Sum(c => c.Budget ?? 0) > 0
                    ? (double)(campaigns.Sum(c => c.Revenue ?? 0) - campaigns.Sum(c => c.Budget ?? 0)) / 
                      (double)campaigns.Sum(c => c.Budget ?? 0) * 100
                    : 0,
                    
                TotalLists = lists.Count,
                TotalSubscribers = lists.Sum(l => l.Members?.Count(m => m.Status == "Subscribed") ?? 0),
                
                TopCampaigns = campaigns
                    .OrderByDescending(c => c.UniqueOpenCount)
                    .Take(5)
                    .Select(c => new {
                        c.Name,
                        c.SentCount,
                        c.UniqueOpenCount,
                        OpenRate = c.SentCount > 0 ? (double)c.UniqueOpenCount / c.SentCount * 100 : 0
                    })
                    .ToList()
            });
        }

        // =============================================
        // USER/TEAM REPORTS
        // =============================================

        [HttpGet("users/activity")]
        public async Task<ActionResult<object>> GetUserActivityReport()
        {
            var activities = await _context.Activities.ToListAsync();

            // Group by activity type as a simple user report
            var typeStats = activities
                .GroupBy(a => a.Type)
                .Select(g => new {
                    Type = g.Key,
                    TotalActivities = g.Count(),
                    CompletedActivities = g.Count(a => a.IsCompleted),
                    PendingActivities = g.Count(a => !a.IsCompleted)
                })
                .OrderByDescending(g => g.TotalActivities)
                .ToList();

            return Ok(new
            {
                ActivityStats = typeStats,
                TopActivityTypes = typeStats.Take(10).ToList()
            });
        }

        // =============================================
        // EXPORT ENDPOINTS
        // =============================================

        private async Task<List<ContactExportDto>> GetContactsForExport()
        {
            var contacts = await _context.Contacts
                .Include(c => c.Company)
                .OrderBy(c => c.LastName)
                .ToListAsync();

            return contacts.Select(c => new ContactExportDto
            {
                FirstName = c.FirstName,
                LastName = c.LastName,
                Email = c.Email,
                Phone = c.Phone,
                JobTitle = c.JobTitle,
                Company = c.Company?.Name,
                Status = c.Status,
                CreatedAt = c.CreatedAt
            }).ToList();
        }

        [HttpGet("export/contacts/csv")]
        public async Task<IActionResult> ExportContactsCsv()
        {
            var data = await GetContactsForExport();
            var csv = new StringBuilder();
            csv.AppendLine("First Name,Last Name,Email,Phone,Job Title,Company,Status,Created At");
            
            foreach (var c in data)
            {
                csv.AppendLine($"\"{c.FirstName}\",\"{c.LastName}\",\"{c.Email}\",\"{c.Phone}\",\"{c.JobTitle}\",\"{c.Company}\",\"{c.Status}\",\"{c.CreatedAt:yyyy-MM-dd}\"");
            }

            return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", "contacts_export.csv");
        }

        [HttpGet("export/contacts/pdf")]
        public async Task<IActionResult> ExportContactsPdf()
        {
            var data = await GetContactsForExport();
            var report = new SavedReport 
            { 
                Name = "Contacts Report", 
                Description = "List of all contacts",
                Category = "Contacts"
            };
            
            var pdfBytes = _pdfExportService.ExportReportToPdf(report, data);
            return File(pdfBytes, "application/pdf", "contacts_export.pdf");
        }

        [HttpGet("export/contacts/excel")]
        public async Task<IActionResult> ExportContactsExcel()
        {
            var data = await GetContactsForExport();
            var report = new SavedReport 
            { 
                Name = "Contacts Report", 
                Description = "List of all contacts",
                Category = "Contacts"
            };
            
            var excelBytes = _excelExportService.ExportReportToExcel(report, data);
            return File(excelBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "contacts_export.xlsx");
        }

        private async Task<List<CompanyExportDto>> GetCompaniesForExport()
        {
            var companies = await _context.Companies
                .Include(c => c.Contacts)
                .OrderBy(c => c.Name)
                .ToListAsync();

            return companies.Select(c => new CompanyExportDto
            {
                Name = c.Name,
                Industry = c.Industry,
                Website = c.Website,
                Phone = c.Phone,
                City = c.City,
                State = c.State,
                ContactCount = c.Contacts?.Count ?? 0,
                CreatedAt = c.CreatedAt
            }).ToList();
        }

        [HttpGet("export/companies/csv")]
        public async Task<IActionResult> ExportCompaniesCsv()
        {
            var data = await GetCompaniesForExport();
            var csv = new StringBuilder();
            csv.AppendLine("Name,Industry,Website,Phone,Address,City,State,Contact Count,Created At");
            
            foreach (var c in data)
            {
                csv.AppendLine($"\"{c.Name}\",\"{c.Industry}\",\"{c.Website}\",\"{c.Phone}\",\"\",\"{c.City}\",\"{c.State}\",{c.ContactCount},\"{c.CreatedAt:yyyy-MM-dd}\"");
            }

            return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", "companies_export.csv");
        }

        [HttpGet("export/companies/pdf")]
        public async Task<IActionResult> ExportCompaniesPdf()
        {
            var data = await GetCompaniesForExport();
            var report = new SavedReport 
            { 
                Name = "Companies Report", 
                Description = "List of all companies",
                Category = "Companies"
            };
            
            var pdfBytes = _pdfExportService.ExportReportToPdf(report, data);
            return File(pdfBytes, "application/pdf", "companies_export.pdf");
        }

        [HttpGet("export/companies/excel")]
        public async Task<IActionResult> ExportCompaniesExcel()
        {
            var data = await GetCompaniesForExport();
            var report = new SavedReport 
            { 
                Name = "Companies Report", 
                Description = "List of all companies",
                Category = "Companies"
            };
            
            var excelBytes = _excelExportService.ExportReportToExcel(report, data);
            return File(excelBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "companies_export.xlsx");
        }

        private async Task<List<OpportunityExportDto>> GetOpportunitiesForExport()
        {
            var opportunities = await _context.Opportunities
                .Include(o => o.Contact)
                .Include(o => o.Company)
                .OrderByDescending(o => o.Amount)
                .ToListAsync();

            return opportunities.Select(o => new OpportunityExportDto
            {
                Name = o.Name,
                Amount = o.Amount,
                Stage = o.Stage,
                Probability = o.Probability,
                ExpectedClose = o.ExpectedCloseDate,
                Contact = o.Contact != null ? $"{o.Contact.FirstName} {o.Contact.LastName}" : null,
                Company = o.Company?.Name,
                Source = o.Source,
                Type = o.Type,
                CreatedAt = o.CreatedAt
            }).ToList();
        }

        [HttpGet("export/opportunities/csv")]
        public async Task<IActionResult> ExportOpportunitiesCsv()
        {
            var data = await GetOpportunitiesForExport();
            var csv = new StringBuilder();
            csv.AppendLine("Name,Amount,Stage,Probability,Expected Close,Contact,Company,Source,Type,Created At");
            
            foreach (var o in data)
            {
                csv.AppendLine($"\"{o.Name}\",{o.Amount},\"{o.Stage}\",{o.Probability},\"{o.ExpectedClose:yyyy-MM-dd}\",\"{o.Contact}\",\"{o.Company}\",\"{o.Source}\",\"{o.Type}\",\"{o.CreatedAt:yyyy-MM-dd}\"");
            }

            return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", "opportunities_export.csv");
        }

        [HttpGet("export/opportunities/pdf")]
        public async Task<IActionResult> ExportOpportunitiesPdf()
        {
            var data = await GetOpportunitiesForExport();
            var report = new SavedReport 
            { 
                Name = "Opportunities Report", 
                Description = "List of all opportunities",
                Category = "Opportunities"
            };
            
            var pdfBytes = _pdfExportService.ExportReportToPdf(report, data);
            return File(pdfBytes, "application/pdf", "opportunities_export.pdf");
        }

        [HttpGet("export/opportunities/excel")]
        public async Task<IActionResult> ExportOpportunitiesExcel()
        {
            var data = await GetOpportunitiesForExport();
            var report = new SavedReport 
            { 
                Name = "Opportunities Report", 
                Description = "List of all opportunities",
                Category = "Opportunities"
            };
            
            var excelBytes = _excelExportService.ExportReportToExcel(report, data);
            return File(excelBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "opportunities_export.xlsx");
        }

        private async Task<List<ActivityExportDto>> GetActivitiesForExport()
        {
            var activities = await _context.Activities
                .Include(a => a.Contact)
                .OrderByDescending(a => a.StartTime)
                .ToListAsync();

            return activities.Select(a => new ActivityExportDto
            {
                Subject = a.Subject,
                Type = a.Type,
                Category = a.Category,
                StartTime = a.StartTime,
                IsCompleted = a.IsCompleted,
                Contact = a.Contact != null ? $"{a.Contact.FirstName} {a.Contact.LastName}" : null,
                Notes = a.Notes,
                CreatedAt = a.CreatedAt
            }).ToList();
        }

        [HttpGet("export/activities/csv")]
        public async Task<IActionResult> ExportActivitiesCsv()
        {
            var data = await GetActivitiesForExport();
            var csv = new StringBuilder();
            csv.AppendLine("Subject,Type,Category,Start Time,Is Completed,Contact,Notes,Created At");
            
            foreach (var a in data)
            {
                csv.AppendLine($"\"{a.Subject}\",\"{a.Type}\",\"{a.Category}\",\"{a.StartTime:yyyy-MM-dd}\",{a.IsCompleted},\"{a.Contact}\",\"{a.Notes?.Replace("\"", "\"\"")}\",\"{a.CreatedAt:yyyy-MM-dd}\"");
            }

            return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", "activities_export.csv");
        }

        [HttpGet("export/activities/pdf")]
        public async Task<IActionResult> ExportActivitiesPdf()
        {
            var data = await GetActivitiesForExport();
            var report = new SavedReport 
            { 
                Name = "Activities Report", 
                Description = "Activity Log",
                Category = "Activities"
            };
            
            var pdfBytes = _pdfExportService.ExportReportToPdf(report, data);
            return File(pdfBytes, "application/pdf", "activities_export.pdf");
        }

        [HttpGet("export/activities/excel")]
        public async Task<IActionResult> ExportActivitiesExcel()
        {
            var data = await GetActivitiesForExport();
            var report = new SavedReport 
            { 
                Name = "Activities Report", 
                Description = "Activity Log",
                Category = "Activities"
            };
            
            var excelBytes = _excelExportService.ExportReportToExcel(report, data);
            return File(excelBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "activities_export.xlsx");
        }

        private async Task<List<GroupExportDto>> GetGroupsForExport()
        {
            var groups = await _context.Groups
                .Include(g => g.Contacts)
                .OrderBy(g => g.Name)
                .ToListAsync();

            return groups.Select(g => new GroupExportDto
            {
                Name = g.Name,
                Description = g.Description,
                IsDynamic = g.IsDynamic,
                MemberCount = g.Contacts?.Count ?? 0,
                CreatedAt = g.CreatedAt
            }).ToList();
        }

        [HttpGet("export/groups/csv")]
        public async Task<IActionResult> ExportGroupsCsv()
        {
            var data = await GetGroupsForExport();
            var csv = new StringBuilder();
            csv.AppendLine("Name,Description,Type,Member Count,Created At");
            
            foreach (var g in data)
            {
                csv.AppendLine($"\"{g.Name}\",\"{g.Description?.Replace("\"", "\"\"")}\",\"{(g.IsDynamic ? "Dynamic" : "Static")}\",{g.MemberCount},\"{g.CreatedAt:yyyy-MM-dd}\"");
            }

            return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", "groups_export.csv");
        }

        [HttpGet("export/groups/pdf")]
        public async Task<IActionResult> ExportGroupsPdf()
        {
            var data = await GetGroupsForExport();
            var report = new SavedReport 
            { 
                Name = "Groups Report", 
                Description = "List of all contact groups",
                Category = "Groups"
            };
            
            var pdfBytes = _pdfExportService.ExportReportToPdf(report, data);
            return File(pdfBytes, "application/pdf", "groups_export.pdf");
        }

        [HttpGet("export/groups/excel")]
        public async Task<IActionResult> ExportGroupsExcel()
        {
            var data = await GetGroupsForExport();
            var report = new SavedReport 
            { 
                Name = "Groups Report", 
                Description = "List of all contact groups",
                Category = "Groups"
            };
            
            var excelBytes = _excelExportService.ExportReportToExcel(report, data);
            return File(excelBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "groups_export.xlsx");
        }

        // =============================================
        // DASHBOARD SUMMARY
        // =============================================

        [HttpGet("dashboard")]
        public async Task<ActionResult<object>> GetDashboardSummary()
        {
            var thirtyDaysAgo = DateTime.UtcNow.AddDays(-30);
            
            var contacts = await _context.Contacts.ToListAsync();
            var companies = await _context.Companies.ToListAsync();
            var opportunities = await _context.Opportunities.ToListAsync();
            var activities = await _context.Activities.ToListAsync();

            return Ok(new
            {
                Contacts = new {
                    Total = contacts.Count,
                    NewThisMonth = contacts.Count(c => c.CreatedAt >= thirtyDaysAgo)
                },
                Companies = new {
                    Total = companies.Count,
                    NewThisMonth = companies.Count(c => c.CreatedAt >= thirtyDaysAgo)
                },
                Opportunities = new {
                    Total = opportunities.Count,
                    Open = opportunities.Count(o => o.Stage != "Closed Won" && o.Stage != "Closed Lost"),
                    WonThisMonth = opportunities.Count(o => o.Stage == "Closed Won" && o.ActualCloseDate >= thirtyDaysAgo),
                    PipelineValue = opportunities.Where(o => o.Stage != "Closed Won" && o.Stage != "Closed Lost").Sum(o => o.Amount)
                },
                Activities = new {
                    Total = activities.Count,
                    CompletedThisMonth = activities.Count(a => a.IsCompleted && a.CompletedAt >= thirtyDaysAgo),
                    Overdue = activities.Count(a => !a.IsCompleted && a.EndTime < DateTime.UtcNow)
                }
            });
        }
        
        // =============================================
        // CUSTOM REPORT BUILDER (Module 8)
        // =============================================

        [HttpPost("saved/run")]
        public async Task<ActionResult<ReportResultDto>> RunCustomReport([FromBody] ReportRunRequestDto request)
        {
            try 
            {
                var result = await _reportService.ExecuteReportAsync(request, GetUserId());
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("saved")]
        public async Task<ActionResult<IEnumerable<SavedReportDto>>> GetSavedReports()
        {
            var userId = GetUserId();
            var reports = await _reportService.GetSavedReportsAsync(userId);
            return Ok(reports);
        }

        [HttpGet("saved/{id}")]
        public async Task<ActionResult<SavedReportDto>> GetSavedReport(int id)
        {
            var report = await _reportService.GetSavedReportAsync(id);
            if (report == null) return NotFound();
            return Ok(report);
        }

        [HttpPost("saved")]
        public async Task<ActionResult<SavedReportDto>> CreateSavedReport([FromBody] CreateSavedReportDto dto)
        {
            var userId = GetUserId();
            var report = await _reportService.CreateSavedReportAsync(userId, dto);
            return CreatedAtAction(nameof(GetSavedReport), new { id = report.Id }, report);
        }

        [HttpDelete("saved/{id}")]
        public async Task<IActionResult> DeleteSavedReport(int id)
        {
            var userId = GetUserId();
            var result = await _reportService.DeleteSavedReportAsync(id, userId);
            if (!result) return NotFound(); // Or Forbidden, but service returns false for both currently
            return NoContent();
        }


        // =============================================
        // SINGLE RECORD EXPORT (Detail View Actions)
        // =============================================

        [HttpGet("export/contacts/{id}/csv")]
        public async Task<IActionResult> ExportSingleContactCsv(int id)
        {
            var contact = await _context.Contacts.Include(c => c.Company).FirstOrDefaultAsync(c => c.Id == id);
            if (contact == null) return NotFound();

            var data = new List<ContactExportDto> { new ContactExportDto
            {
                FirstName = contact.FirstName,
                LastName = contact.LastName,
                Email = contact.Email,
                Phone = contact.Phone,
                JobTitle = contact.JobTitle,
                Company = contact.Company?.Name,
                Status = contact.Status,
                CreatedAt = contact.CreatedAt
            }};

            var csv = new StringBuilder();
            csv.AppendLine("First Name,Last Name,Email,Phone,Job Title,Company,Status,Created At");
            foreach (var c in data)
            {
                csv.AppendLine($"\"{c.FirstName}\",\"{c.LastName}\",\"{c.Email}\",\"{c.Phone}\",\"{c.JobTitle}\",\"{c.Company}\",\"{c.Status}\",\"{c.CreatedAt:yyyy-MM-dd}\"");
            }

            return File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv", $"contact_{id}_export.csv");
        }

        [HttpGet("export/contacts/{id}/pdf")]
        public async Task<IActionResult> ExportSingleContactPdf(int id)
        {
            var contact = await _context.Contacts.Include(c => c.Company).FirstOrDefaultAsync(c => c.Id == id);
            if (contact == null) return NotFound();

            var data = new List<ContactExportDto> { new ContactExportDto
            {
                FirstName = contact.FirstName,
                LastName = contact.LastName,
                Email = contact.Email,
                Phone = contact.Phone,
                JobTitle = contact.JobTitle,
                Company = contact.Company?.Name,
                Status = contact.Status,
                CreatedAt = contact.CreatedAt
            }};

            var report = new SavedReport 
            { 
                Name = $"Contact Report: {contact.FirstName} {contact.LastName}", 
                Description = "Single contact record details",
                Category = "Contacts"
            };
            
            var pdfBytes = _pdfExportService.ExportReportToPdf(report, data);
            return File(pdfBytes, "application/pdf", $"contact_{id}_export.pdf");
        }

        [HttpGet("export/contacts/{id}/excel")]
        public async Task<IActionResult> ExportSingleContactExcel(int id)
        {
            var contact = await _context.Contacts.Include(c => c.Company).FirstOrDefaultAsync(c => c.Id == id);
            if (contact == null) return NotFound();

            var data = new List<ContactExportDto> { new ContactExportDto
            {
                FirstName = contact.FirstName,
                LastName = contact.LastName,
                Email = contact.Email,
                Phone = contact.Phone,
                JobTitle = contact.JobTitle,
                Company = contact.Company?.Name,
                Status = contact.Status,
                CreatedAt = contact.CreatedAt
            }};

            var report = new SavedReport 
            { 
                Name = $"Contact Report: {contact.FirstName} {contact.LastName}", 
                Description = "Single contact record details",
                Category = "Contacts"
            };
            
            var excelBytes = _excelExportService.ExportReportToExcel(report, data);
            return File(excelBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", $"contact_{id}_export.xlsx");
        }

    }

    public class GroupExportDto
    {
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public bool IsDynamic { get; set; }
        public int MemberCount { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}

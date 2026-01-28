using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CRM.Api.Data;
using CRM.Api.Models.Reporting;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;

namespace CRM.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/scheduled-reports")]
    public class ScheduledReportsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<ScheduledReportsController> _logger;

        public ScheduledReportsController(ApplicationDbContext context, ILogger<ScheduledReportsController> logger)
        {
            _context = context;
            _logger = logger;
        }

        // GET: api/scheduled-reports
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ScheduledReport>>> GetScheduledReports()
        {
            var userId = GetUserId();
            return await _context.ScheduledReports
                .Where(r => r.CreatedByUserId == userId)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();
        }

        // GET: api/scheduled-reports/5
        [HttpGet("{id}")]
        public async Task<ActionResult<ScheduledReport>> GetScheduledReport(int id)
        {
            var userId = GetUserId();
            var report = await _context.ScheduledReports.FindAsync(id);

            if (report == null)
            {
                return NotFound();
            }

            if (report.CreatedByUserId != userId)
            {
                return Forbid();
            }

            return report;
        }

        // POST: api/scheduled-reports
        [HttpPost]
        public async Task<ActionResult<ScheduledReport>> CreateScheduledReport(ScheduledReport report)
        {
            report.CreatedByUserId = GetUserId();
            report.CreatedAt = DateTime.UtcNow;
            report.NextRunAt = CalculateNextRunTime(report);
            
            _context.ScheduledReports.Add(report);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetScheduledReport), new { id = report.Id }, report);
        }

        // PUT: api/scheduled-reports/5
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateScheduledReport(int id, ScheduledReport report)
        {
            if (id != report.Id) return BadRequest();

            var userId = GetUserId();
            var existing = await _context.ScheduledReports.FindAsync(id);
            if (existing == null) return NotFound();
            if (existing.CreatedByUserId != userId) return Forbid();

            existing.Name = report.Name;
            existing.Frequency = report.Frequency;
            existing.Recipients = report.Recipients;
            existing.Format = report.Format;
            existing.ReportType = report.ReportType;
            existing.StandardReportName = report.StandardReportName;
            existing.SavedReportId = report.SavedReportId;
            existing.DayOfWeek = report.DayOfWeek;
            existing.DayOfMonth = report.DayOfMonth;
            existing.RunAtHour = report.RunAtHour;
            existing.IsActive = report.IsActive;
            
            // Recalculate next run time
            if (existing.IsActive)
            {
                 existing.NextRunAt = CalculateNextRunTime(existing);
            }

            await _context.SaveChangesAsync();
            return NoContent();
        }

        // DELETE: api/scheduled-reports/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteScheduledReport(int id)
        {
            var userId = GetUserId();
            var report = await _context.ScheduledReports.FindAsync(id);
            if (report == null) return NotFound();
            if (report.CreatedByUserId != userId) return Forbid();

            _context.ScheduledReports.Remove(report);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private int GetUserId()
        {
            var idClaim = User.FindFirst(ClaimTypes.NameIdentifier);
            return idClaim != null && int.TryParse(idClaim.Value, out int id) ? id : 0;
        }

        private DateTime CalculateNextRunTime(ScheduledReport schedule)
        {
            var now = DateTime.UtcNow;
            DateTime nextRun = now.Date.AddHours(schedule.RunAtHour);
            
            if (nextRun <= now) nextRun = nextRun.AddDays(1);
            
            if (schedule.Frequency == "Daily")
            {
                // Logic handled by base nextRun <= now check partially, but let's be explicit
                // nextRun is closest future run time
            }
            else if (schedule.Frequency == "Weekly" && schedule.DayOfWeek.HasValue)
            {
                var targetDay = (DayOfWeek)schedule.DayOfWeek.Value;
                while (nextRun.DayOfWeek != targetDay)
                {
                    nextRun = nextRun.AddDays(1);
                }
            }
            else if (schedule.Frequency == "Monthly")
            {
                // Go to next month
                nextRun = now.Date.AddMonths(1).AddHours(schedule.RunAtHour);
                // Adjust day (simplified)
                int daysInMonth = DateTime.DaysInMonth(nextRun.Year, nextRun.Month);
                int day = Math.Min(schedule.DayOfMonth ?? 1, daysInMonth);
                nextRun = new DateTime(nextRun.Year, nextRun.Month, day, (int)nextRun.Hour, 0, 0, DateTimeKind.Utc);
            }

            return nextRun;
        }
    }
}

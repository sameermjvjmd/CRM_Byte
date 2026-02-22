using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace CRM.Api.Models.Reporting
{
    public class ScheduledReport
    {
        public int Id { get; set; }

        [Required]
        [StringLength(200)]
        public string Name { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string Frequency { get; set; } = "Weekly"; // Daily, Weekly, Monthly

        // Day of week (0-6) or Day of month (1-31)
        public int? DayOfWeek { get; set; }
        public int? DayOfMonth { get; set; }
        
        // Time of day to run (UTC hour)
        public int RunAtHour { get; set; } = 8; // 8 AM UTC default

        [Required]
        [StringLength(500)]
        public string Recipients { get; set; } = string.Empty; // Comma separated emails

        [Required]
        [StringLength(10)]
        public string Format { get; set; } = "PDF"; // PDF, Excel, CSV

        // What report to run?
        [Required]
        [StringLength(50)]
        public string ReportType { get; set; } = "Standard"; // Standard, Custom

        // For Standard reports: Contacts, Companies, etc.
        [StringLength(50)]
        public string? StandardReportName { get; set; }

        // For Custom reports: Link to SavedReport
        public int? SavedReportId { get; set; }
        public SavedReport? SavedReport { get; set; }

        // State
        public bool IsActive { get; set; } = true;
        public DateTime? LastRunAt { get; set; }
        public DateTime NextRunAt { get; set; } = DateTime.UtcNow;

        // Audit
        public int CreatedByUserId { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}

using CRM.Api.Models.Integrations;

namespace CRM.Api.Services.Integrations
{
    public interface IO365EmailService
    {
        Task<EmailSyncResult> PullEmailsAsync(int userId);
    }

    public class EmailSyncResult
    {
        public int PulledCount { get; set; }
        public int NewCount { get; set; }
        public int LinkedCount { get; set; }
        public string? Error { get; set; }
    }
}

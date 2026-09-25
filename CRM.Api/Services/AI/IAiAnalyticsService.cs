using System.Threading.Tasks;
using CRM.Api.DTOs.Reporting;

namespace CRM.Api.Services.AI
{
    public interface IAiAnalyticsService
    {
        Task<ReportRunRequestDto> GenerateReportConfigAsync(string prompt, int tenantId);
    }
}

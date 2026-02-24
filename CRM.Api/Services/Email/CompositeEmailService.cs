using CRM.Api.Models.Email;
using CRM.Api.Services.Integrations;
using System.Security.Claims;

namespace CRM.Api.Services.Email
{
    public class CompositeEmailService : IEmailService
    {
        private readonly SmtpEmailService _smtpService;
        private readonly GraphEmailService _graphService;
        private readonly GmailEmailService _gmailService;
        private readonly IO365Service _o365Service;
        private readonly IGmailService _gmailIntegrationService;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly ILogger<CompositeEmailService> _logger;

        public CompositeEmailService(
            SmtpEmailService smtpService,
            GraphEmailService graphService,
            GmailEmailService gmailService,
            IO365Service o365Service,
            IGmailService gmailIntegrationService,
            IHttpContextAccessor httpContextAccessor,
            ILogger<CompositeEmailService> logger)
        {
            _smtpService = smtpService;
            _graphService = graphService;
            _gmailService = gmailService;
            _o365Service = o365Service;
            _gmailIntegrationService = gmailIntegrationService;
            _httpContextAccessor = httpContextAccessor;
            _logger = logger;
        }

        private int? GetCurrentUserId()
        {
            var user = _httpContextAccessor.HttpContext?.User;
            if (user == null) return null;

            var claim = user.FindFirst(ClaimTypes.NameIdentifier);
            if (claim != null && int.TryParse(claim.Value, out int userId))
            {
                return userId;
            }
            return null;
        }

        public async Task SendEmailAsync(string to, string subject, string body, bool isHtml = true)
        {
            var userId = GetCurrentUserId();
            if (userId.HasValue)
            {
                var o365status = await _o365Service.GetConnectionStatusAsync(userId.Value);
                if (o365status.IsConnected)
                {
                    try
                    {
                        await _graphService.SendGraphEmailAsync(userId.Value, to, subject, body, isHtml);
                        return;
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, "Failed to send via Graph API, falling back.");
                    }
                }

                var gmailStatus = await _gmailIntegrationService.GetConnectionStatusAsync(userId.Value);
                if (gmailStatus.IsConnected)
                {
                    try
                    {
                        await _gmailService.SendEmailAsync(to, subject, body, isHtml);
                        return;
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, "Failed to send via Gmail API, falling back to SMTP.");
                    }
                }
            }
            
            await _smtpService.SendEmailAsync(to, subject, body, isHtml);
        }

        public async Task SendEmailAsync(string to, string subject, string body, bool isHtml, string? cc, string? bcc, List<string>? attachmentPaths = null)
        {
            var userId = GetCurrentUserId();
             if (userId.HasValue)
            {
                var o365status = await _o365Service.GetConnectionStatusAsync(userId.Value);
                if (o365status.IsConnected)
                {
                    try 
                    {
                        // Graph service implementation for this overload is pending but we can try basic sending if no attachments
                        if (attachmentPaths == null || attachmentPaths.Count == 0)
                        {
                             await _graphService.SendGraphEmailAsync(userId.Value, to, subject, body, isHtml);
                             return;
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, "Failed to send via Graph API (Overload 2), falling back.");
                    }
                }

                var gmailStatus = await _gmailIntegrationService.GetConnectionStatusAsync(userId.Value);
                if (gmailStatus.IsConnected)
                {
                    try
                    {
                        await _gmailService.SendEmailAsync(to, subject, body, isHtml, cc, bcc, attachmentPaths);
                        return;
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, "Failed to send via Gmail API (Overload 2), falling back to SMTP.");
                    }
                }
            }

            await _smtpService.SendEmailAsync(to, subject, body, isHtml, cc, bcc, attachmentPaths);
        }

        public async Task SendEmailAsync(string to, string subject, string body, bool isHtml, string? cc, string? bcc, Dictionary<string, byte[]>? attachments)
        {
             var userId = GetCurrentUserId();
             if (userId.HasValue)
            {
                var o365status = await _o365Service.GetConnectionStatusAsync(userId.Value);
                if (o365status.IsConnected)
                {
                    try
                    {
                        await _graphService.SendGraphEmailAsync(userId.Value, to, subject, body, isHtml, attachments);
                        return;
                    }
                    catch (Exception ex){ 
                         _logger.LogError(ex, "Failed to send via Graph API (Overload 3 with Dictionary attachments), falling back."); 
                    }
                }

                var gmailStatus = await _gmailIntegrationService.GetConnectionStatusAsync(userId.Value);
                if (gmailStatus.IsConnected)
                {
                    try
                    {
                        await _gmailService.SendEmailAsync(to, subject, body, isHtml, cc, bcc, attachments);
                        return;
                    }
                    catch (Exception ex)
                    {
                        _logger.LogError(ex, "Failed to send via Gmail API (Overload 3 with Dictionary attachments), falling back to SMTP.");
                    }
                }
            }

            await _smtpService.SendEmailAsync(to, subject, body, isHtml, cc, bcc, attachments);
        }

        public Task SendEmailWithTemplateAsync(string to, int templateId, Dictionary<string, string> placeholders)
        {
            // Templates might use SMTP for now as parsing them for Graph is complex
            return _smtpService.SendEmailWithTemplateAsync(to, templateId, placeholders);
        }

        public async Task<SentEmail> RecordSentEmailAsync(SentEmail sentEmail)
        {
            // Record logic is likely shared or handled by the underlying service?
            // Actually, SmtpEmailService probably saves to DB. Graph service currently does NOT save to local DB (it saves to Sent Items in O365).
            // We should probably save to local DB regardless for audit.
            return await _smtpService.RecordSentEmailAsync(sentEmail);
        }

        public Task ProcessScheduledEmailsAsync()
        {
            return _smtpService.ProcessScheduledEmailsAsync();
        }
    }
}

using CRM.Api.Models.Email;
using CRM.Api.Services.Integrations;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Security.Claims;

namespace CRM.Api.Services.Email
{
    public class GmailEmailService : IEmailService
    {
        private readonly IGmailService _gmailService;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILogger<GmailEmailService> _logger;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public GmailEmailService(
            IGmailService gmailService, 
            IHttpClientFactory httpClientFactory, 
            ILogger<GmailEmailService> logger,
            IHttpContextAccessor httpContextAccessor)
        {
            _gmailService = gmailService;
            _httpClientFactory = httpClientFactory;
            _logger = logger;
            _httpContextAccessor = httpContextAccessor;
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
            if (!userId.HasValue) throw new UnauthorizedAccessException("User not authenticated.");
            await SendGmailAsync(userId.Value, to, subject, body, isHtml);
        }

        public async Task SendEmailAsync(string to, string subject, string body, bool isHtml, string? cc, string? bcc, List<string>? attachmentPaths = null)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue) throw new UnauthorizedAccessException("User not authenticated.");
            
            var attachments = new Dictionary<string, byte[]>();
            if (attachmentPaths != null)
            {
                foreach (var path in attachmentPaths)
                {
                    if (File.Exists(path))
                    {
                        attachments[Path.GetFileName(path)] = await File.ReadAllBytesAsync(path);
                    }
                }
            }

            await SendGmailAsync(userId.Value, to, subject, body, isHtml, attachments);
        }

        public async Task SendEmailAsync(string to, string subject, string body, bool isHtml, string? cc, string? bcc, Dictionary<string, byte[]>? attachments)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue) throw new UnauthorizedAccessException("User not authenticated.");
            await SendGmailAsync(userId.Value, to, subject, body, isHtml, attachments);
        }

        private async Task SendGmailAsync(int userId, string to, string subject, string body, bool isHtml, Dictionary<string, byte[]>? attachments = null)
        {
            var accessToken = await _gmailService.GetAccessTokenAsync(userId);
            if (string.IsNullOrEmpty(accessToken))
            {
                throw new InvalidOperationException("Could not retrieve Access Token for Gmail API.");
            }

            // Construct RFC 2822 email format (Simplified for basic sending, without complex attachments layout for now)
            var builder = new StringBuilder();
            builder.AppendLine($"To: {to}");
            builder.AppendLine($"Subject: =?utf-8?B?{Convert.ToBase64String(Encoding.UTF8.GetBytes(subject))}?=");
            builder.AppendLine("MIME-Version: 1.0");

            if (attachments == null || attachments.Count == 0)
            {
                builder.AppendLine($"Content-Type: {(isHtml ? "text/html" : "text/plain")}; charset=\"utf-8\"");
                builder.AppendLine("Content-Transfer-Encoding: base64");
                builder.AppendLine();
                builder.AppendLine(Convert.ToBase64String(Encoding.UTF8.GetBytes(body)));
            }
            else
            {
                string boundary = "boundary_" + Guid.NewGuid().ToString("N");
                builder.AppendLine($"Content-Type: multipart/mixed; boundary=\"{boundary}\"");
                builder.AppendLine();
                builder.AppendLine($"--{boundary}");
                builder.AppendLine($"Content-Type: {(isHtml ? "text/html" : "text/plain")}; charset=\"utf-8\"");
                builder.AppendLine("Content-Transfer-Encoding: base64");
                builder.AppendLine();
                builder.AppendLine(Convert.ToBase64String(Encoding.UTF8.GetBytes(body)));
                builder.AppendLine();

                foreach (var attachment in attachments)
                {
                    builder.AppendLine($"--{boundary}");
                    builder.AppendLine($"Content-Type: application/octet-stream; name=\"{attachment.Key}\"");
                    builder.AppendLine($"Content-Disposition: attachment; filename=\"{attachment.Key}\"");
                    builder.AppendLine("Content-Transfer-Encoding: base64");
                    builder.AppendLine();
                    builder.AppendLine(Convert.ToBase64String(attachment.Value));
                    builder.AppendLine();
                }
                builder.AppendLine($"--{boundary}--");
            }

            var rawMessage = Convert.ToBase64String(Encoding.UTF8.GetBytes(builder.ToString()))
                .Replace('+', '-')
                .Replace('/', '_')
                .Replace("=", "");

            var messagePayload = new { raw = rawMessage };

            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
            
            var json = JsonSerializer.Serialize(messagePayload);
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await client.PostAsync("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", content);

            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                _logger.LogError("Gmail API Error for User {UserId}: {Error}", userId, error);
                throw new Exception($"Failed to send email via Gmail API: {response.StatusCode}. Details: {error}");
            }
        }

        public Task SendEmailWithTemplateAsync(string to, int templateId, Dictionary<string, string> placeholders)
        {
            throw new NotImplementedException("Handled by Composite");
        }

        public Task<SentEmail> RecordSentEmailAsync(SentEmail sentEmail)
        {
            return Task.FromResult(sentEmail);
        }

        public Task ProcessScheduledEmailsAsync()
        {
            return Task.CompletedTask;
        }
    }
}

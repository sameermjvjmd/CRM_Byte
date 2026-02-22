using CRM.Api.Models.Email;
using CRM.Api.Services.Integrations;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Linq;
using Microsoft.AspNetCore.Http;
using System.Security.Claims;

namespace CRM.Api.Services.Email
{
    public class GraphEmailService : IEmailService
    {
        private readonly IO365Service _o365Service;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILogger<GraphEmailService> _logger;
        private readonly IHttpContextAccessor _httpContextAccessor;
        private const string GraphApiUrl = "https://graph.microsoft.com/v1.0";

        public GraphEmailService(
            IO365Service o365Service, 
            IHttpClientFactory httpClientFactory, 
            ILogger<GraphEmailService> logger,
            IHttpContextAccessor httpContextAccessor)
        {
            _o365Service = o365Service;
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
            await SendGraphEmailAsync(userId.Value, to, subject, body, isHtml);
        }

        public async Task SendEmailAsync(string to, string subject, string body, bool isHtml, string? cc, string? bcc, List<string>? attachmentPaths = null)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue) throw new UnauthorizedAccessException("User not authenticated.");
            
            // For now, if there are attachment paths, we still might need to load them.
            // But let's try to implement a basic version.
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

            await SendGraphEmailAsync(userId.Value, to, subject, body, isHtml, attachments);
        }

        public async Task SendEmailAsync(string to, string subject, string body, bool isHtml, string? cc, string? bcc, Dictionary<string, byte[]>? attachments)
        {
            var userId = GetCurrentUserId();
            if (!userId.HasValue) throw new UnauthorizedAccessException("User not authenticated.");
            await SendGraphEmailAsync(userId.Value, to, subject, body, isHtml, attachments);
        }

        // Helper to send email via Graph
        public async Task SendGraphEmailAsync(int userId, string to, string subject, string body, bool isHtml, Dictionary<string, byte[]>? attachments = null)
        {
            var accessToken = await _o365Service.GetAccessTokenAsync(userId);
            if (string.IsNullOrEmpty(accessToken))
            {
                throw new InvalidOperationException("Could not retrieve Access Token for Graph API.");
            }

            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

            // Better approach using explicit structure construction for JSON serialization
            var messagePayload = new
            {
                message = new
                {
                    subject = subject,
                    body = new
                    {
                        contentType = isHtml ? "HTML" : "Text",
                        content = body
                    },
                    toRecipients = new[]
                    {
                        new { emailAddress = new { address = to } }
                    },
                    attachments = attachments != null && attachments.Count > 0 ? attachments.Select(a => new Dictionary<string, object>
                    {
                        { "@odata.type", "#microsoft.graph.fileAttachment" },
                        { "name", a.Key },
                        { "contentType", GetContentType(a.Key) },
                        { "contentBytes", Convert.ToBase64String(a.Value) }
                    }).ToArray() : null
                },
                saveToSentItems = true // Should be boolean, not string
            };

            var json = JsonSerializer.Serialize(messagePayload, new JsonSerializerOptions { 
                DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull 
            });
            var content = new StringContent(json, Encoding.UTF8, "application/json");

            var response = await client.PostAsync($"{GraphApiUrl}/me/sendMail", content);

            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                _logger.LogError("Graph API Error for User {UserId}: {Error}", userId, error);
                throw new Exception($"Failed to send email via Graph API: {response.StatusCode}. Details: {error}");
            }
        }

        private string GetContentType(string fileName)
        {
            var ext = Path.GetExtension(fileName).ToLower();
            return ext switch
            {
                ".pdf" => "application/pdf",
                ".docx" => "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                ".doc" => "application/msword",
                ".jpg" => "image/jpeg",
                ".jpeg" => "image/jpeg",
                ".png" => "image/png",
                ".txt" => "text/plain",
                _ => "application/octet-stream"
            };
        }

        public Task SendEmailWithTemplateAsync(string to, int templateId, Dictionary<string, string> placeholders)
        {
            // This is complex for Graph without SmtpEmailService's rendering logic.
            // Returning Task.CompletedTask but this should ideally be handled by CompositeEmailService falling back.
            throw new NotImplementedException("SendEmailWithTemplateAsync is not supported directly by GraphEmailService. Use CompositeEmailService.");
        }

        public Task<SentEmail> RecordSentEmailAsync(SentEmail sentEmail)
        {
            // Record to local DB for audit/history
            // This usually happens in the controller or a higher level service.
            // For now, we return the entity as is.
            return Task.FromResult(sentEmail);
        }

        public Task ProcessScheduledEmailsAsync()
        {
            // Background processing is usually handled by a dedicated service.
            return Task.CompletedTask;
        }
    }
}

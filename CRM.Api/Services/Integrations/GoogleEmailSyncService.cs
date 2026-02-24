using CRM.Api.Data;
using CRM.Api.Models;
using CRM.Api.Models.Integrations;
using Microsoft.EntityFrameworkCore;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace CRM.Api.Services.Integrations
{
    public interface IGoogleEmailSyncService
    {
        Task<EmailSyncResult> PullEmailsAsync(int userId);
    }

    public class GoogleEmailSyncService : IGoogleEmailSyncService
    {
        private readonly ApplicationDbContext _context;
        private readonly IGmailService _gmailService;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILogger<GoogleEmailSyncService> _logger;

        private const string GmailApiBase = "https://gmail.googleapis.com/gmail/v1/users/me";

        public GoogleEmailSyncService(
            ApplicationDbContext context,
            IGmailService gmailService,
            IHttpClientFactory httpClientFactory,
            ILogger<GoogleEmailSyncService> logger)
        {
            _context = context;
            _gmailService = gmailService;
            _httpClientFactory = httpClientFactory;
            _logger = logger;
        }

        public async Task<EmailSyncResult> PullEmailsAsync(int userId)
        {
            var result = new EmailSyncResult();

            try
            {
                var accessToken = await _gmailService.GetAccessTokenAsync(userId);
                var client = _httpClientFactory.CreateClient();
                client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

                // Step 1: Get list of message IDs (inbox, last 50)
                var listResponse = await client.GetAsync($"{GmailApiBase}/messages?maxResults=50&labelIds=INBOX");
                if (!listResponse.IsSuccessStatusCode)
                {
                    var err = await listResponse.Content.ReadAsStringAsync();
                    _logger.LogError("Gmail API Error (list messages): {Error}", err);
                    result.Error = err;
                    return result;
                }

                var listJson = JsonDocument.Parse(await listResponse.Content.ReadAsStringAsync());
                if (!listJson.RootElement.TryGetProperty("messages", out var messagesList))
                {
                    _logger.LogInformation("No Gmail messages found for user {UserId}", userId);
                    return result;
                }

                var messageIds = messagesList.EnumerateArray()
                    .Select(m => m.GetProperty("id").GetString()!)
                    .ToList();

                result.PulledCount = messageIds.Count;

                // Cache contacts for matching
                var contactEmails = await _context.ContactEmails.AsNoTracking().ToListAsync();
                var contacts = await _context.Contacts.AsNoTracking().ToListAsync();

                // Step 2: Fetch each message's details
                foreach (var msgId in messageIds)
                {
                    try
                    {
                        // Skip already-synced messages (O365MessageId field reused for Gmail message ID)
                        if (await _context.SyncedEmails.AnyAsync(e => e.O365MessageId == msgId && e.Provider == "Google"))
                            continue;

                        var msgResponse = await client.GetAsync(
                            $"{GmailApiBase}/messages/{msgId}?format=metadata&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Subject&metadataHeaders=Date");

                        if (!msgResponse.IsSuccessStatusCode) continue;

                        var msgJson = JsonDocument.Parse(await msgResponse.Content.ReadAsStringAsync());
                        var root = msgJson.RootElement;

                        // Parse headers
                        string subject = "", from = "", to = "", dateStr = "";
                        if (root.TryGetProperty("payload", out var payload) &&
                            payload.TryGetProperty("headers", out var headers))
                        {
                            foreach (var header in headers.EnumerateArray())
                            {
                                var name = header.GetProperty("name").GetString() ?? "";
                                var value = header.GetProperty("value").GetString() ?? "";
                                switch (name.ToLowerInvariant())
                                {
                                    case "subject": subject = value; break;
                                    case "from":    from = ExtractEmail(value); break;
                                    case "to":      to = value; break;
                                    case "date":    dateStr = value; break;
                                }
                            }
                        }

                        var sentAt = DateTime.TryParse(dateStr, out var dt) ? dt.ToUniversalTime() : DateTime.UtcNow;
                        var snippet = root.TryGetProperty("snippet", out var snip) ? snip.GetString() ?? "" : "";

                        // Try to link to a contact by email
                        int? contactId = null;
                        if (!string.IsNullOrEmpty(from))
                        {
                            var ceMatch = contactEmails.FirstOrDefault(ce =>
                                ce.Email.Equals(from, StringComparison.OrdinalIgnoreCase));
                            if (ceMatch != null) contactId = ceMatch.ContactId;
                            else
                            {
                                var cMatch = contacts.FirstOrDefault(c =>
                                    (c.Email ?? "").Equals(from, StringComparison.OrdinalIgnoreCase));
                                if (cMatch != null) contactId = cMatch.Id;
                            }
                        }

                        _context.SyncedEmails.Add(new SyncedEmail
                        {
                            O365MessageId = msgId,   // Reusing field: stores Gmail message ID
                            Provider      = "Google",
                            Subject       = subject,
                            Body          = snippet,
                            SentAt        = sentAt,
                            FromAddress   = from,
                            ToAddresses   = to,
                            UserId        = userId,
                            ContactId     = contactId,
                            CreatedAt     = DateTime.UtcNow
                        });

                        result.NewCount++;
                        if (contactId.HasValue) result.LinkedCount++;
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning("Failed to process Gmail message {MsgId}: {Error}", msgId, ex.Message);
                    }
                }

                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error syncing Gmail inbox for user {UserId}", userId);
                result.Error = ex.Message;
            }

            return result;
        }

        /// <summary>Extracts the email address from a "Display Name &lt;email@domain.com&gt;" header.</summary>
        private static string ExtractEmail(string header)
        {
            var start = header.IndexOf('<');
            var end   = header.IndexOf('>');
            if (start >= 0 && end > start)
                return header.Substring(start + 1, end - start - 1).Trim();
            return header.Trim();
        }
    }
}

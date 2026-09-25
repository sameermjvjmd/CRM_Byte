using CRM.Api.Data;
using CRM.Api.Models;
using CRM.Api.Models.Integrations;
using Microsoft.EntityFrameworkCore;
using System.Net.Http.Headers;
using System.Text.Json;

namespace CRM.Api.Services.Integrations
{
    public class O365EmailService : IO365EmailService
    {
        private readonly ApplicationDbContext _context;
        private readonly IO365Service _o365Service;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILogger<O365EmailService> _logger;
        private const string GraphApiUrl = "https://graph.microsoft.com/v1.0";

        public O365EmailService(
            ApplicationDbContext context,
            IO365Service o365Service,
            IHttpClientFactory httpClientFactory,
            ILogger<O365EmailService> logger)
        {
            _context = context;
            _o365Service = o365Service;
            _httpClientFactory = httpClientFactory;
            _logger = logger;
        }

        public async Task<EmailSyncResult> PullEmailsAsync(int userId)
        {
            var result = new EmailSyncResult { PulledCount = 0, NewCount = 0, LinkedCount = 0 };

            try
            {
                var accessToken = await _o365Service.GetAccessTokenAsync(userId);
                var client = _httpClientFactory.CreateClient();
                client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

                // Fetch top 50 messages from Inbox
                var response = await client.GetAsync($"{GraphApiUrl}/me/messages?$top=50&$select=id,subject,bodyPreview,sentDateTime,from,toRecipients");

                if (!response.IsSuccessStatusCode)
                {
                    var error = await response.Content.ReadAsStringAsync();
                    _logger.LogError("Graph API Error Pulling Emails: {Error}", error);
                    result.Error = error;
                    return result;
                }

                var content = await response.Content.ReadAsStringAsync();
                var json = JsonDocument.Parse(content);
                var messages = json.RootElement.GetProperty("value");

                result.PulledCount = messages.GetArrayLength();

                // Get all contact emails to speed up linking
                var contactEmails = await _context.ContactEmails.AsNoTracking().ToListAsync();
                var contacts = await _context.Contacts.AsNoTracking().ToListAsync();

                foreach (var msg in messages.EnumerateArray())
                {
                    var o365Id = msg.GetProperty("id").GetString()!;
                    
                    // Check if already exists
                    if (await _context.SyncedEmails.AnyAsync(e => e.O365MessageId == o365Id && e.Provider == "Office365"))
                        continue;

                    var subject = msg.GetProperty("subject").GetString() ?? "(No Subject)";
                    var bodyPreview = msg.GetProperty("bodyPreview").GetString() ?? "";
                    var sentAt = msg.GetProperty("sentDateTime").GetDateTime();
                    
                    // From
                    string from = "";
                    if (msg.TryGetProperty("from", out var fromProp) && fromProp.TryGetProperty("emailAddress", out var ea)) {
                        from = ea.GetProperty("address").GetString() ?? "";
                    }

                    // To
                    List<string> toList = new List<string>();
                    if (msg.TryGetProperty("toRecipients", out var toProp)) {
                        foreach (var recipient in toProp.EnumerateArray()) {
                            if (recipient.TryGetProperty("emailAddress", out var rea)) {
                                toList.Add(rea.GetProperty("address").GetString() ?? "");
                            }
                        }
                    }
                    var toStr = string.Join("; ", toList);

                    // Link to contact if possible
                    int? matchedContactId = null;

                    // Match from sender
                    if (!string.IsNullOrEmpty(from)) {
                        var match = contactEmails.FirstOrDefault(ce => ce.Email.Equals(from, StringComparison.OrdinalIgnoreCase))
                                 ?? (object?)contacts.FirstOrDefault(c => (c.Email ?? "").Equals(from, StringComparison.OrdinalIgnoreCase));
                        
                        if (match != null)
                        {
                            matchedContactId = match is ContactEmail ce ? ce.ContactId : ((Contact)match).Id;
                        }
                    }

                    // If not matched by from, try matching by any toRecipient
                    if (matchedContactId == null && toList.Any()) {
                        foreach (var recipientEmail in toList) {
                            var matchTo = contactEmails.FirstOrDefault(ce => ce.Email.Equals(recipientEmail, StringComparison.OrdinalIgnoreCase))
                                     ?? (object?)contacts.FirstOrDefault(c => (c.Email ?? "").Equals(recipientEmail, StringComparison.OrdinalIgnoreCase));
                            
                            if (matchTo != null) {
                                matchedContactId = matchTo is ContactEmail ce ? ce.ContactId : ((Contact)matchTo).Id;
                                break;
                            }
                        }
                    }

                    var syncedEmail = new SyncedEmail
                    {
                        O365MessageId = o365Id,
                        Provider = "Office365",
                        Subject = subject,
                        Body = bodyPreview,
                        SentAt = sentAt,
                        FromAddress = from,
                        ToAddresses = toStr,
                        UserId = userId,
                        ContactId = matchedContactId,
                        CreatedAt = DateTime.UtcNow
                    };

                    _context.SyncedEmails.Add(syncedEmail);
                    result.NewCount++;
                    if (matchedContactId.HasValue) result.LinkedCount++;
                }

                await _context.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error pulling emails for user {UserId}", userId);
                result.Error = ex.Message;
            }

            return result;
        }
    }
}

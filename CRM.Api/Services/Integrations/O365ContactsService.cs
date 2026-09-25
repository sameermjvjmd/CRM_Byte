using CRM.Api.Data;
using CRM.Api.Models;
using CRM.Api.Models.Integrations;
using Microsoft.EntityFrameworkCore;
using System.Net.Http.Headers;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.IO;

namespace CRM.Api.Services.Integrations
{
    public interface IO365ContactsService
    {
        Task<ContactSyncMapping> SyncContactToO365Async(int contactId, int userId);
        Task<(int success, int fail, string details)> SyncAllContactsAsync(int userId);
        Task<(int created, int updated, int fail, string details)> PullContactsFromO365Async(int userId);
        Task<(int pulled, int pushed, int fail, string details)> PerformTwoWaySyncAsync(int userId);
        Task DeleteO365ContactAsync(int contactId, int userId);
        Task SyncContactPhotoAsync(int contactId, int userId);
    }

    public class O365ContactsService : IO365ContactsService
    {
        private readonly ApplicationDbContext _context;
        private readonly IO365Service _o365Service;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILogger<O365ContactsService> _logger;
        private const string GraphApiUrl = "https://graph.microsoft.com/v1.0";

        public O365ContactsService(
            ApplicationDbContext context,
            IO365Service o365Service,
            IHttpClientFactory httpClientFactory,
            ILogger<O365ContactsService> logger)
        {
            _context = context;
            _o365Service = o365Service;
            _httpClientFactory = httpClientFactory;
            _logger = logger;
        }

        // ... methods ...

        public async Task SyncContactPhotoAsync(int contactId, int userId)
        {
            var mapping = await _context.ContactSyncMappings
                .FirstOrDefaultAsync(m => m.ContactId == contactId && m.UserId == userId);

            if (mapping == null) return; // Not synced

            var contact = await _context.Contacts.FindAsync(contactId);
            if (contact == null || string.IsNullOrEmpty(contact.PhotoUrl)) return;

            var accessToken = await _o365Service.GetAccessTokenAsync(userId);
            await SyncContactPhotoToO365Async(mapping.O365ContactId, accessToken, contact.PhotoUrl);
        }

        private async Task SyncContactPhotoToO365Async(string o365Id, string accessToken, string photoUrl)
        {
            try
            {
                byte[] content = null;
                string contentType = "image/jpeg";

                if (photoUrl.StartsWith("data:"))
                {
                    // Handle Base64 Data URI
                    var commaIndex = photoUrl.IndexOf(',');
                    if (commaIndex >= 0)
                    {
                        var base64 = photoUrl.Substring(commaIndex + 1);
                        content = Convert.FromBase64String(base64);
                        
                        // Try to extract content type
                        var semicolonIndex = photoUrl.IndexOf(';');
                        if (semicolonIndex > 5)
                        {
                            contentType = photoUrl.Substring(5, semicolonIndex - 5);
                        }
                    }
                }
                else if (photoUrl.StartsWith("/uploads/")) 
                {
                    // Legacy file path support
                    var fullPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", photoUrl.TrimStart('/'));
                    if (File.Exists(fullPath))
                    {
                        content = await File.ReadAllBytesAsync(fullPath);
                    }
                }

                if (content == null) return;

                var client = _httpClientFactory.CreateClient();
                client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

                var byteContent = new ByteArrayContent(content);
                byteContent.Headers.ContentType = new MediaTypeHeaderValue(contentType);

                var response = await client.PutAsync($"{GraphApiUrl}/me/contacts/{o365Id}/photo/$value", byteContent);
                if (response.IsSuccessStatusCode)
                {
                    _logger.LogInformation("Successfully pushed photo for O365 contact {O365Id}", o365Id);
                }
                else
                {
                    _logger.LogWarning("Failed to push photo for O365 contact {O365Id}: {Status}", o365Id, response.StatusCode);
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to push photo for O365 contact {O365Id}", o365Id);
            }
        }

        private async Task EnsureSyncTablesExistAsync()
        {
            try
            {
                await _context.Database.ExecuteSqlRawAsync(@"
                    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='ContactSyncMappings' AND xtype='U')
                    BEGIN
                        CREATE TABLE [ContactSyncMappings] (
                            [Id] int NOT NULL IDENTITY,
                            [ContactId] int NOT NULL,
                            [UserId] int NOT NULL,
                            [O365ContactId] nvarchar(max) NOT NULL,
                            [ChangeKey] nvarchar(max) NULL,
                            [LastSyncedAt] datetime2 NOT NULL,
                            [SyncDirection] nvarchar(max) NOT NULL DEFAULT 'ToO365',
                            [CreatedAt] datetime2 NOT NULL,
                            [UpdatedAt] datetime2 NULL,
                            CONSTRAINT [PK_ContactSyncMappings] PRIMARY KEY ([Id]),
                            CONSTRAINT [FK_ContactSyncMappings_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]) ON DELETE CASCADE,
                            CONSTRAINT [FK_ContactSyncMappings_TenantUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [TenantUsers] ([Id]) ON DELETE CASCADE
                        );
                        CREATE INDEX [IX_ContactSyncMappings_ContactId] ON [ContactSyncMappings] ([ContactId]);
                        CREATE INDEX [IX_ContactSyncMappings_UserId] ON [ContactSyncMappings] ([UserId]);
                    END
                ");
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to ensure ContactSyncMappings exists.");
            }
        }

        public async Task<ContactSyncMapping> SyncContactToO365Async(int contactId, int userId)
        {
            await EnsureSyncTablesExistAsync();

            var contact = await _context.Contacts
                .Include(c => c.Company)
                .Include(c => c.ContactEmails)
                .FirstOrDefaultAsync(c => c.Id == contactId);
            
            if (contact == null)
            {
                throw new ArgumentException("Contact not found");
            }

            var accessToken = await _o365Service.GetAccessTokenAsync(userId);
            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

            // Use PrimaryEmail property which falls back to legacy Email field
            var email = contact.PrimaryEmail;

            // Check if already synced
            var existingMapping = await _context.ContactSyncMappings
                .FirstOrDefaultAsync(m => m.ContactId == contactId && m.UserId == userId);

            string o365ContactId;
            var payload = MapToO365ContactJson(contact);

            if (existingMapping != null)
            {
                // Update existing O365 contact
                var content = new StringContent(payload, Encoding.UTF8, "application/json");
                var response = await client.PatchAsync($"{GraphApiUrl}/me/contacts/{existingMapping.O365ContactId}", content);
                
                if (!response.IsSuccessStatusCode)
                {
                    var error = await response.Content.ReadAsStringAsync();
                    _logger.LogError("Graph API Error for Syncing Contact {ContactId} for user {UserId}: {StatusCode} - {Error}. Payload sent: {Payload}", contactId, userId, response.StatusCode, error, payload);
                    
                    // If contact was deleted in O365, we might get a 404. In that case, we should probably recreate it.
                    if (response.StatusCode == System.Net.HttpStatusCode.NotFound)
                    {
                        _logger.LogInformation("Contact {ContactId} not found in O365 (404), treating as deleted in O365, will recreate.", contactId);
                        existingMapping = null; // Forces creation below
                    }
                    else
                    {
                        throw new Exception($"Failed to update O365 contact: {response.StatusCode} - {error}");
                    }
                }
                else
                {
                    var responseJson = await response.Content.ReadAsStringAsync();
                    _logger.LogInformation("Successfully updated O365 contact {ContactId}. Response: {Response}", contactId, responseJson);
                    var updatedContact = JsonSerializer.Deserialize<JsonElement>(responseJson);
                    var changeKey = updatedContact.TryGetProperty("changeKey", out var ck) ? ck.GetString() : null;

                    existingMapping.LastSyncedAt = DateTime.UtcNow;
                    existingMapping.UpdatedAt = DateTime.UtcNow;
                    existingMapping.ChangeKey = changeKey;
                    o365ContactId = existingMapping.O365ContactId;
                }
            }
            
            // Re-check existingMapping because we might have nullified it if 404
            if (existingMapping != null)
            {
                o365ContactId = existingMapping.O365ContactId;
                _logger.LogInformation("Updating existing O365 contact {O365Id}", o365ContactId);
                var response = await client.PatchAsync($"{GraphApiUrl}/me/contacts/{o365ContactId}", new StringContent(payload, Encoding.UTF8, "application/json"));
                if (!response.IsSuccessStatusCode)
                {
                    _logger.LogError("Failed to update O365 contact: {Status}", response.StatusCode);
                }
                else
                {
                    // Push photo if exists
                    if (!string.IsNullOrEmpty(contact.PhotoUrl))
                    {
                        await SyncContactPhotoToO365Async(o365ContactId, accessToken, contact.PhotoUrl);
                    }

                    existingMapping.LastSyncedAt = DateTime.UtcNow;
                    existingMapping.SyncDirection = "Both";
                }
            }
            else
            {
                _logger.LogInformation("Creating new O365 contact for CRM ID {ContactId}", contactId);
                var response = await client.PostAsync($"{GraphApiUrl}/me/contacts", new StringContent(payload, Encoding.UTF8, "application/json"));
                if (!response.IsSuccessStatusCode)
                {
                    var error = await response.Content.ReadAsStringAsync();
                    _logger.LogError("Failed to create O365 contact: {Status} - {Error}", response.StatusCode, error);
                    throw new Exception($"Failed to sync: {response.StatusCode}");
                }

                var result = await response.Content.ReadFromJsonAsync<JsonElement>();
                o365ContactId = result.GetProperty("id").GetString()!;

                // Push photo if exists
                if (!string.IsNullOrEmpty(contact.PhotoUrl))
                {
                    await SyncContactPhotoToO365Async(o365ContactId, accessToken, contact.PhotoUrl);
                }

                existingMapping = new ContactSyncMapping
                {
                    ContactId = contactId,
                    UserId = userId,
                    O365ContactId = o365ContactId,
                    SyncDirection = "Both",
                    LastSyncedAt = DateTime.UtcNow,
                    CreatedAt = DateTime.UtcNow
                };
                _context.ContactSyncMappings.Add(existingMapping);
            }

            await _context.SaveChangesAsync();
            return existingMapping;
        }

        public async Task<(int success, int fail, string details)> SyncAllContactsAsync(int userId)
        {
            _logger.LogInformation("Starting bulk contact sync for User {UserId}", userId);
            
            // Ensure tables exist in current tenant DB
            await EnsureSyncTablesExistAsync();

            var contacts = await _context.Contacts.ToListAsync();
            _logger.LogInformation("Found {Count} total contacts in database.", contacts.Count);

            int successCount = 0;
            int failCount = 0;
            var errorDetails = new StringBuilder();
            
            foreach (var contact in contacts)
            {
                try
                {
                    await SyncContactToO365Async(contact.Id, userId);
                    successCount++;
                }
                catch (Exception ex)
                {
                    failCount++;
                    _logger.LogError(ex, "Failed to sync contact {ContactId} for user {UserId}", contact.Id, userId);
                    errorDetails.AppendLine($"Contact {contact.FirstName} {contact.LastName} (ID: {contact.Id}): {ex.Message}");
                }
            }

            var resultMsg = $"Bulk contact sync completed for User {userId}. Success: {successCount}, Failed: {failCount}";
            _logger.LogInformation(resultMsg);

            return (successCount, failCount, errorDetails.ToString());
        }

        public async Task<(int created, int updated, int fail, string details)> PullContactsFromO365Async(int userId)
        {
            _logger.LogInformation("Starting pull contacts from O365 for User {UserId}", userId);
            await EnsureSyncTablesExistAsync();

            var accessToken = await _o365Service.GetAccessTokenAsync(userId);
            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

            var response = await client.GetAsync($"{GraphApiUrl}/me/contacts?$top=100"); // LIMIT 100 for now
            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                throw new Exception($"Failed to fetch contacts from O365: {response.StatusCode} - {error}");
            }

            var responseJson = await response.Content.ReadAsStringAsync();
            var result = JsonSerializer.Deserialize<JsonElement>(responseJson);
            var o365Contacts = result.GetProperty("value").EnumerateArray();

            int createdCount = 0;
            int updatedCount = 0;
            int failCount = 0;
            var errorDetails = new StringBuilder();

            foreach (var o365Contact in o365Contacts)
            {
                try
                {
                    var o365Id = o365Contact.GetProperty("id").GetString()!;
                    var firstName = o365Contact.TryGetProperty("givenName", out var g) ? g.GetString() : "";
                    var lastName = o365Contact.TryGetProperty("surname", out var s) ? s.GetString() : "";
                    var jobTitle = o365Contact.TryGetProperty("jobTitle", out var j) ? j.GetString() : "";
                    
                    // Extract email
                    string? email = null;
                    if (o365Contact.TryGetProperty("emailAddresses", out var emails) && emails.GetArrayLength() > 0)
                    {
                        email = emails[0].GetProperty("address").GetString();
                    }

                    // Check if already mapped
                    var mapping = await _context.ContactSyncMappings
                        .FirstOrDefaultAsync(m => m.O365ContactId == o365Id && m.UserId == userId);

                    Contact? crmContact = null;

                    if (mapping != null)
                    {
                        crmContact = await _context.Contacts.FindAsync(mapping.ContactId);
                        if (crmContact != null)
                        {
                            _logger.LogInformation("Found existing mapping for O365 contact {O365Id}, updating CRM contact {ContactId}", o365Id, crmContact.Id);
                            // Update CRM Contact
                            UpdateCrmContactFields(crmContact, firstName, lastName, jobTitle);
                            if (!string.IsNullOrEmpty(email) && string.IsNullOrEmpty(crmContact.Email)) crmContact.Email = email;
                            
                            // Sync Photo
                            crmContact.PhotoUrl = await SyncContactPhotoFromO365Async(o365Id, accessToken, crmContact.PhotoUrl);
                            
                            updatedCount++;
                        }
                    }
                    else
                    {
                        // Check if CRM Contact exists with this email (only if email present)
                        if (!string.IsNullOrEmpty(email))
                        {
                            crmContact = await _context.Contacts
                                .Include(c => c.ContactEmails)
                                .FirstOrDefaultAsync(c => c.Email == email || c.ContactEmails.Any(e => e.Email == email));
                        }

                        if (crmContact != null)
                        {
                            _logger.LogInformation("Found CRM contact by email {Email} for O365 contact {O365Id}, creating mapping.", email, o365Id);
                            // Update existing and create mapping
                            UpdateCrmContactFields(crmContact, firstName, lastName, jobTitle);
                            
                            // Sync Photo
                            crmContact.PhotoUrl = await SyncContactPhotoFromO365Async(o365Id, accessToken, crmContact.PhotoUrl);
                            
                            updatedCount++;
                        }
                        else
                        {
                            _logger.LogInformation("Creating new CRM contact for O365 contact {O365Id} ({FirstName} {LastName})", o365Id, firstName, lastName);
                            // Create new CRM Contact
                            crmContact = new Contact
                            {
                                FirstName = !string.IsNullOrWhiteSpace(firstName) ? firstName : (!string.IsNullOrWhiteSpace(lastName) ? lastName : "Unnamed"),
                                LastName = !string.IsNullOrWhiteSpace(lastName) ? lastName : "O365",
                                JobTitle = jobTitle,
                                Email = email, // Set legacy field too
                                Status = "Active",
                                CreatedAt = DateTime.UtcNow,
                                LeadSource = "O365 Sync"
                            };

                            // Sync Photo
                            crmContact.PhotoUrl = await SyncContactPhotoFromO365Async(o365Id, accessToken, null);

                            if (!string.IsNullOrEmpty(email))
                            {
                                crmContact.ContactEmails.Add(new ContactEmail
                                {
                                    Email = email,
                                    IsPrimary = true,
                                    EmailType = "Work"
                                });
                            }

                            _context.Contacts.Add(crmContact);
                            await _context.SaveChangesAsync(); // Save to get Id
                            createdCount++;
                        }

                        // Create mapping
                        mapping = new ContactSyncMapping
                        {
                            ContactId = crmContact.Id,
                            UserId = userId,
                            O365ContactId = o365Id,
                            SyncDirection = "Both",
                            LastSyncedAt = DateTime.UtcNow,
                            CreatedAt = DateTime.UtcNow
                        };
                        _context.ContactSyncMappings.Add(mapping);
                    }

                    if (crmContact != null)
                    {
                        await _context.SaveChangesAsync();
                    }
                }
                catch (Exception ex)
                {
                    failCount++;
                    _logger.LogError(ex, "Failed to pull O365 contact");
                    errorDetails.AppendLine($"O365 Contact Error: {ex.Message}");
                }
            }

            return (createdCount, updatedCount, failCount, errorDetails.ToString());
        }

        public async Task<(int pulled, int pushed, int fail, string details)> PerformTwoWaySyncAsync(int userId)
        {
            _logger.LogInformation("Starting full two-way contact sync for User {UserId}", userId);
            var details = new StringBuilder();
            
            // 1. Pull from O365
            var pullResult = await PullContactsFromO365Async(userId);
            details.AppendLine($"Pull completed: {pullResult.created} created, {pullResult.updated} updated.");
            if (!string.IsNullOrEmpty(pullResult.details)) details.AppendLine("Pull Errors: " + pullResult.details);

            // 2. Push back to O365 (to sync any new/updated CRM contacts)
            var pushResult = await SyncAllContactsAsync(userId);
            details.AppendLine($"Push completed: {pushResult.success} successful.");
            if (!string.IsNullOrEmpty(pushResult.details)) details.AppendLine("Push Errors: " + pushResult.details);

            int totalFail = pullResult.fail + pushResult.fail;
            return (pullResult.created + pullResult.updated, pushResult.success, totalFail, details.ToString());
        }

        private void UpdateCrmContactFields(Contact contact, string? firstName, string? lastName, string? jobTitle)
        {
            if (!string.IsNullOrWhiteSpace(firstName)) contact.FirstName = firstName;
            if (!string.IsNullOrWhiteSpace(lastName)) contact.LastName = lastName;
            if (!string.IsNullOrWhiteSpace(jobTitle)) contact.JobTitle = jobTitle;
            contact.LastModifiedAt = DateTime.UtcNow;
        }

        private async Task<string?> SyncContactPhotoFromO365Async(string o365Id, string accessToken, string? existingPhotoUrl)
        {
            try
            {
                var client = _httpClientFactory.CreateClient();
                client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

                var response = await client.GetAsync($"{GraphApiUrl}/me/contacts/{o365Id}/photo/$value");
                if (response.IsSuccessStatusCode)
                {
                    var content = await response.Content.ReadAsByteArrayAsync();

                    // Save to wwwroot/uploads/contacts/
                    var fileName = $"{o365Id}.jpg";
                    var relativePath = $"/uploads/contacts/{fileName}";
                    var webRootPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
                    var fullPath = Path.Combine(webRootPath, "uploads", "contacts", fileName);

                    Directory.CreateDirectory(Path.GetDirectoryName(fullPath)!);
                    await File.WriteAllBytesAsync(fullPath, content);

                    _logger.LogInformation("Successfully synced photo for O365 contact {O365Id} to {Path}", o365Id, relativePath);
                    return relativePath;
                }
            }
            catch (Exception ex)
            {
                _logger.LogWarning(ex, "Failed to sync photo for O365 contact {O365Id}", o365Id);
            }
            return existingPhotoUrl;
        }



        public async Task DeleteO365ContactAsync(int contactId, int userId)
        {
            var mapping = await _context.ContactSyncMappings
                .FirstOrDefaultAsync(m => m.ContactId == contactId && m.UserId == userId);

            if (mapping == null) return;

            var accessToken = await _o365Service.GetAccessTokenAsync(userId);
            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

            var response = await client.DeleteAsync($"{GraphApiUrl}/me/contacts/{mapping.O365ContactId}");
            
            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                _logger.LogWarning("Failed to delete O365 contact {O365Id}: {Error}", mapping.O365ContactId, error);
            }

            _context.ContactSyncMappings.Remove(mapping);
            await _context.SaveChangesAsync();
        }

        private string MapToO365ContactJson(CRM.Api.Models.Contact crmContact)
        {
            var email = crmContact.PrimaryEmail;
            var contactObj = new
            {
                givenName = crmContact.FirstName,
                surname = crmContact.LastName,
                emailAddresses = !string.IsNullOrEmpty(email) ? new[]
                {
                    new { address = email, name = $"{crmContact.FirstName} {crmContact.LastName}" }
                } : null,
                businessPhones = !string.IsNullOrEmpty(crmContact.Phone) 
                    ? new[] { crmContact.Phone } 
                    : Array.Empty<string>(),
                jobTitle = crmContact.JobTitle ?? "",
                companyName = crmContact.Company?.Name ?? ""
            };

            return JsonSerializer.Serialize(contactObj, new JsonSerializerOptions { DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull });
        }
    }
}

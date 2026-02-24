using CRM.Api.Data;
using CRM.Api.Models;
using CRM.Api.Models.Integrations;
using Microsoft.EntityFrameworkCore;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace CRM.Api.Services.Integrations
{
    public interface IO365CalendarService
    {
        Task<CalendarSyncMapping> CreateEventAsync(int activityId, int userId);
        Task<CalendarSyncMapping> UpdateEventAsync(int activityId, int userId);
        Task<(int pulled, int pushed, int fail, string details)> SyncAllEventsAsync(int userId);
        Task DeleteEventAsync(int activityId, int userId);
    }

    public class O365CalendarService : IO365CalendarService
    {
        private readonly ApplicationDbContext _context;
        private readonly IO365Service _o365Service;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILogger<O365CalendarService> _logger;
        private const string GraphApiUrl = "https://graph.microsoft.com/v1.0";

        public O365CalendarService(
            ApplicationDbContext context,
            IO365Service o365Service,
            IHttpClientFactory httpClientFactory,
            ILogger<O365CalendarService> logger)
        {
            _context = context;
            _o365Service = o365Service;
            _httpClientFactory = httpClientFactory;
            _logger = logger;
        }

        public async Task<CalendarSyncMapping> CreateEventAsync(int activityId, int userId)
        {
            var activity = await _context.Activities
                .Include(a => a.Contact)
                .FirstOrDefaultAsync(a => a.Id == activityId);

            if (activity == null)
            {
                throw new ArgumentException("Activity not found");
            }

            var accessToken = await _o365Service.GetAccessTokenAsync(userId);
            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

            // Check if already synced
            var existingMapping = await _context.CalendarSyncMappings
                .FirstOrDefaultAsync(m => m.ActivityId == activityId && m.UserId == userId && m.Provider == "Office365");

            string o365EventId;

            if (existingMapping != null)
            {
                // Update existing event
                var updatePayload = MapToO365EventJson(activity);
                var content = new StringContent(updatePayload, Encoding.UTF8, "application/json");
                var response = await client.PatchAsync($"{GraphApiUrl}/me/calendar/events/{existingMapping.O365EventId}", content);

                if (!response.IsSuccessStatusCode)
                {
                    var error = await response.Content.ReadAsStringAsync();
                    throw new Exception($"Failed to update O365 event: {error}");
                }

                var responseJson = await response.Content.ReadAsStringAsync();
                var updatedEvent = JsonSerializer.Deserialize<JsonElement>(responseJson);
                var changeKey = updatedEvent.TryGetProperty("changeKey", out var ck) ? ck.GetString() : null;

                existingMapping.LastSyncedAt = DateTime.UtcNow;
                existingMapping.UpdatedAt = DateTime.UtcNow;
                existingMapping.ChangeKey = changeKey;
                o365EventId = existingMapping.O365EventId;
            }
            else
            {
                // Create new event
                var createPayload = MapToO365EventJson(activity);
                var content = new StringContent(createPayload, Encoding.UTF8, "application/json");
                var response = await client.PostAsync($"{GraphApiUrl}/me/calendar/events", content);

                if (!response.IsSuccessStatusCode)
                {
                    var error = await response.Content.ReadAsStringAsync();
                    _logger.LogError("Graph API Error (Create Event): {Status} - {Error}. Payload: {Payload}", response.StatusCode, error, createPayload);
                    throw new Exception($"Failed to create O365 event: {error}");
                }

                var responseJson = await response.Content.ReadAsStringAsync();
                var createdEvent = JsonSerializer.Deserialize<JsonElement>(responseJson);
                o365EventId = createdEvent.GetProperty("id").GetString()!;
                
                // Get ChangeKey
                var changeKey = createdEvent.TryGetProperty("changeKey", out var ck) ? ck.GetString() : null;

                existingMapping = new CalendarSyncMapping
                {
                    ActivityId = activityId,
                    UserId = userId,
                    O365EventId = o365EventId,
                    ChangeKey = changeKey,
                    LastSyncedAt = DateTime.UtcNow,
                    CreatedAt = DateTime.UtcNow,
                    Provider = "Office365"
                };
                _context.CalendarSyncMappings.Add(existingMapping);
            }

            await _context.SaveChangesAsync();
            return existingMapping;
        }

        public async Task<CalendarSyncMapping> UpdateEventAsync(int activityId, int userId)
        {
            return await CreateEventAsync(activityId, userId); // Reuse create logic (handles update)
        }

        public async Task DeleteEventAsync(int activityId, int userId)
        {
            var mapping = await _context.CalendarSyncMappings
                .FirstOrDefaultAsync(m => m.ActivityId == activityId && m.UserId == userId && m.Provider == "Office365");

            if (mapping == null) return;

            var accessToken = await _o365Service.GetAccessTokenAsync(userId);
            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

            var response = await client.DeleteAsync($"{GraphApiUrl}/me/calendar/events/{mapping.O365EventId}");

            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                _logger.LogWarning("Failed to delete O365 event: {Error}", error);
            }

            _context.CalendarSyncMappings.Remove(mapping);
            await _context.SaveChangesAsync();
        }

        public async Task<(int pulled, int pushed, int fail, string details)> SyncAllEventsAsync(int userId)
        {
            _logger.LogInformation("Starting 2-way calendar sync for User {UserId}", userId);
            var details = new StringBuilder();
            
            // 1. Pull from O365
            var pullResult = await PullEventsFromO365Async(userId);
            details.AppendLine($"Pull completed: {pullResult.created} created, {pullResult.updated} updated.");
            if (!string.IsNullOrEmpty(pullResult.details)) details.AppendLine("Pull Errors: " + pullResult.details);

            // 2. Push to O365 (Process unsynced or modified local activities)
            int pushedCount = 0;
            int pushFailCount = 0;

            var activities = await _context.Activities
                .Where(a => a.StartTime > DateTime.UtcNow.AddMonths(-1)) // Only sync recent
                .ToListAsync();

            foreach (var activity in activities)
            {
                try
                {
                    await CreateEventAsync(activity.Id, userId);
                    pushedCount++;
                }
                catch (Exception ex)
                {
                    pushFailCount++;
                    _logger.LogError("Failed to sync activity {ActivityId} ({Subject}): {Error}", activity.Id, activity.Subject, ex.Message);
                    if (ex.InnerException != null)
                        _logger.LogError("Inner Exception: {Inner}", ex.InnerException.Message);
                }
            }
            
            details.AppendLine($"Push completed: {pushedCount} synced.");

            return (pullResult.created + pullResult.updated, pushedCount, pullResult.fail + pushFailCount, details.ToString());
        }

        private async Task<(int created, int updated, int fail, string details)> PullEventsFromO365Async(int userId)
        {
             _logger.LogInformation("Pulling events from O365 for User {UserId}", userId);
            
            var accessToken = await _o365Service.GetAccessTokenAsync(userId);
            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);

            // Fetch events for the last month and next 6 months
            var startDateTime = DateTime.UtcNow.AddMonths(-1).ToString("yyyy-MM-ddTHH:mm:ss", System.Globalization.CultureInfo.InvariantCulture);
            var endDateTime = DateTime.UtcNow.AddMonths(6).ToString("yyyy-MM-ddTHH:mm:ss", System.Globalization.CultureInfo.InvariantCulture);
            
            var url = $"{GraphApiUrl}/me/calendar/events?$filter=start/dateTime ge '{startDateTime}' and end/dateTime le '{endDateTime}'&$top=100";
            
            var response = await client.GetAsync(url);
            if (!response.IsSuccessStatusCode)
            {
                 var error = await response.Content.ReadAsStringAsync();
                 throw new Exception($"Failed to fetch events from O365: {response.StatusCode} - {error}");
            }

            var responseJson = await response.Content.ReadAsStringAsync();
            var result = JsonSerializer.Deserialize<JsonElement>(responseJson);
            
            if (!result.TryGetProperty("value", out var valueProp))
            {
                _logger.LogWarning("Graph API response missing 'value' property: {Response}", responseJson);
                return (0, 0, 0, "No 'value' property in response");
            }

            var o365Events = valueProp.EnumerateArray().ToList();
            _logger.LogInformation("Successfully fetched {Count} events from Graph", o365Events.Count);

            int createdCount = 0;
            int updatedCount = 0;
            int failCount = 0;
            var errorDetails = new StringBuilder();

            foreach (var o365Event in o365Events)
            {
                try
                {
                    var o365Id = o365Event.GetProperty("id").GetString()!;
                    var subject = o365Event.TryGetProperty("subject", out var s) ? s.GetString() : "No Subject";
                    var bodyPreview = o365Event.TryGetProperty("bodyPreview", out var b) ? b.GetString() : "";
                    
                    var startProp = o365Event.GetProperty("start");
                    var startStr = startProp.GetProperty("dateTime").GetString();
                    var startTime = DateTime.Parse(startStr);

                    var endProp = o365Event.GetProperty("end");
                    var endStr = endProp.GetProperty("dateTime").GetString();
                    var endTime = DateTime.Parse(endStr);
                    
                    var location = "";
                    if (o365Event.TryGetProperty("location", out var locProp) && locProp.TryGetProperty("displayName", out var locName))
                    {
                        location = locName.GetString();
                    }

                    // Check mapping
                    var mapping = await _context.CalendarSyncMappings
                        .FirstOrDefaultAsync(m => m.O365EventId == o365Id && m.UserId == userId && m.Provider == "Office365");

                    if (mapping != null)
                    {
                        // Update existing Activity
                        var activity = await _context.Activities.FindAsync(mapping.ActivityId);
                        if (activity != null)
                        {
                            activity.Subject = subject;
                            activity.Notes = bodyPreview; // Or full body if needed
                            activity.StartTime = startTime;
                            activity.EndTime = endTime;
                            activity.Location = location;
                            
                            mapping.LastSyncedAt = DateTime.UtcNow;
                            updatedCount++;
                        }
                    }
                    else
                    {
                        // Create new Activity
                        var activity = new Activity
                        {
                            Subject = subject,
                            Notes = bodyPreview,
                            StartTime = startTime,
                            EndTime = endTime,
                            Location = location,
                            // Status = "Scheduled", // Property does not exist
                            Priority = "Normal",
                            Type = "Meeting", // Was ActivityType
                            CreatedAt = DateTime.UtcNow,
                            HasReminder = false
                        };
                        
                        _context.Activities.Add(activity);
                        await _context.SaveChangesAsync(); // Save to get ID

                        // Create mapping
                        mapping = new CalendarSyncMapping
                        {
                            ActivityId = activity.Id,
                            UserId = userId,
                            O365EventId = o365Id,
                            SyncDirection = "Both",
                            LastSyncedAt = DateTime.UtcNow,
                            CreatedAt = DateTime.UtcNow,
                            Provider = "Office365"
                        };
                        _context.CalendarSyncMappings.Add(mapping);
                        createdCount++;
                    }
                }
                catch (Exception ex)
                {
                    failCount++;
                    _logger.LogError(ex, "Failed to process O365 event");
                    errorDetails.AppendLine($"Event Error: {ex.Message}");
                }
            }
            
            await _context.SaveChangesAsync();
            return (createdCount, updatedCount, failCount, errorDetails.ToString());
        }

        private string MapToO365EventJson(Activity activity)
        {
            var start = activity.StartTime;
            var end = activity.EndTime;

            // Ensure end time is at least 30 minutes after start time for O365 validation
            if (end <= start || end == default)
            {
                end = start.AddHours(1);
            }

            var eventObj = new
            {
                subject = activity.Subject,
                body = new
                {
                    contentType = "Text",
                    content = activity.Notes ?? ""
                },
                start = new
                {
                    dateTime = start.ToString("yyyy-MM-ddTHH:mm:ss", System.Globalization.CultureInfo.InvariantCulture),
                    timeZone = "UTC"
                },
                end = new
                {
                    dateTime = end.ToString("yyyy-MM-ddTHH:mm:ss", System.Globalization.CultureInfo.InvariantCulture),
                    timeZone = "UTC"
                },
                location = !string.IsNullOrEmpty(activity.Location)
                    ? new { displayName = activity.Location }
                    : null,
                isReminderOn = true,
                reminderMinutesBeforeStart = 15
            };

            var options = new JsonSerializerOptions
            {
                DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            };

            return JsonSerializer.Serialize(eventObj, options);
        }
    }
}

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
    public interface IGoogleCalendarService
    {
        Task<CalendarSyncMapping> CreateEventAsync(int activityId, int userId);
        Task<CalendarSyncMapping> UpdateEventAsync(int activityId, int userId);
        Task<(int pulled, int pushed, int fail, string details)> SyncAllEventsAsync(int userId);
        Task DeleteEventAsync(int activityId, int userId);
    }

    public class GoogleCalendarService : IGoogleCalendarService
    {
        private readonly ApplicationDbContext _context;
        private readonly IGmailService _gmailService;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILogger<GoogleCalendarService> _logger;

        private const string CalendarApiBase = "https://www.googleapis.com/calendar/v3";
        private const string Provider = "Google";

        public GoogleCalendarService(
            ApplicationDbContext context,
            IGmailService gmailService,
            IHttpClientFactory httpClientFactory,
            ILogger<GoogleCalendarService> logger)
        {
            _context = context;
            _gmailService = gmailService;
            _httpClientFactory = httpClientFactory;
            _logger = logger;
        }

        // ─────────────────────────────────────────────
        // Push CRM Activity → Google Calendar
        // ─────────────────────────────────────────────
        public async Task<CalendarSyncMapping> CreateEventAsync(int activityId, int userId)
        {
            var activity = await _context.Activities
                .Include(a => a.Contact)
                .FirstOrDefaultAsync(a => a.Id == activityId);

            if (activity == null)
                throw new ArgumentException("Activity not found");

            var accessToken = await _gmailService.GetAccessTokenAsync(userId);
            var client = CreateClient(accessToken);

            // Check for existing mapping (Google provider - use the Provider column)
            var existingMapping = await _context.CalendarSyncMappings
                .FirstOrDefaultAsync(m => m.ActivityId == activityId && m.UserId == userId && m.Provider == Provider);

            string googleEventId;

            if (existingMapping != null)
            {
                // Update existing
                var payload = MapToGoogleEventJson(activity);
                var content = new StringContent(payload, Encoding.UTF8, "application/json");
                var response = await client.PatchAsync(
                    $"{CalendarApiBase}/calendars/primary/events/{existingMapping.O365EventId}", content);

                if (!response.IsSuccessStatusCode)
                {
                    var error = await response.Content.ReadAsStringAsync();
                    _logger.LogError("Google Calendar API Error (Update): {Status} - {Error}", response.StatusCode, error);
                    throw new Exception($"Failed to update Google event: {error}");
                }

                existingMapping.LastSyncedAt = DateTime.UtcNow;
                existingMapping.UpdatedAt = DateTime.UtcNow;
                googleEventId = existingMapping.O365EventId;
            }
            else
            {
                // Create new
                var payload = MapToGoogleEventJson(activity);
                var content = new StringContent(payload, Encoding.UTF8, "application/json");
                var response = await client.PostAsync(
                    $"{CalendarApiBase}/calendars/primary/events", content);

                if (!response.IsSuccessStatusCode)
                {
                    var error = await response.Content.ReadAsStringAsync();
                    _logger.LogError("Google Calendar API Error (Create/Update): {Status} - {Error}", response.StatusCode, error);
                    throw new Exception($"Failed to create/update Google event: {error}");
                }

                var responseJson = await response.Content.ReadAsStringAsync();
                var createdEvent = JsonSerializer.Deserialize<JsonElement>(responseJson);
                googleEventId = createdEvent.GetProperty("id").GetString()!;

                existingMapping = new CalendarSyncMapping
                {
                    ActivityId = activityId,
                    UserId = userId,
                    O365EventId = googleEventId,   // Reusing field for Google event ID
                    Provider = Provider,          // Correct column for provider
                    SyncDirection = "2Way",       // Use this for actual sync logic if needed
                    LastSyncedAt = DateTime.UtcNow,
                    CreatedAt = DateTime.UtcNow
                };
                _context.CalendarSyncMappings.Add(existingMapping);
            }

            await _context.SaveChangesAsync();
            return existingMapping;
        }

        public async Task<CalendarSyncMapping> UpdateEventAsync(int activityId, int userId)
        {
            return await CreateEventAsync(activityId, userId); // Handles both create and update
        }

        public async Task DeleteEventAsync(int activityId, int userId)
        {
            var mapping = await _context.CalendarSyncMappings
                .FirstOrDefaultAsync(m => m.ActivityId == activityId && m.UserId == userId && m.Provider == Provider);

            if (mapping == null) return;

            var accessToken = await _gmailService.GetAccessTokenAsync(userId);
            var client = CreateClient(accessToken);

            var response = await client.DeleteAsync(
                $"{CalendarApiBase}/calendars/primary/events/{mapping.O365EventId}");

            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                _logger.LogWarning("Failed to delete Google Calendar event: {Error}", error);
            }

            _context.CalendarSyncMappings.Remove(mapping);
            await _context.SaveChangesAsync();
        }

        // ─────────────────────────────────────────────
        // 2-Way Sync: Pull from Google + Push CRM → Google
        // ─────────────────────────────────────────────
        public async Task<(int pulled, int pushed, int fail, string details)> SyncAllEventsAsync(int userId)
        {
            _logger.LogInformation("Starting Google Calendar 2-way sync for User {UserId}", userId);
            var details = new StringBuilder();

            // 1. Pull events from Google Calendar → CRM Activities
            var pullResult = await PullEventsFromGoogleAsync(userId);
            details.AppendLine($"Pull: {pullResult.created} created, {pullResult.updated} updated.");
            if (!string.IsNullOrEmpty(pullResult.details))
                details.AppendLine("Pull Errors: " + pullResult.details);

            // 2. Push CRM Activities → Google Calendar (last 1 month)
            int pushedCount = 0, pushFailCount = 0;
            var activities = await _context.Activities
                .Where(a => a.StartTime > DateTime.UtcNow.AddMonths(-1))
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
                    _logger.LogError("Failed to push activity {ActivityId} to Google: {Error}", activity.Id, ex.Message);
                    // Append the actual error message so the controller can return it to the frontend
                    details.AppendLine($"Push Fail [Activity {activity.Id}]: {ex.Message}");
                }
            }

            details.AppendLine($"Push: {pushedCount} synced, {pushFailCount} failed.");

            return (pullResult.created + pullResult.updated, pushedCount, pullResult.fail + pushFailCount, details.ToString());
        }

        private async Task<(int created, int updated, int fail, string details)> PullEventsFromGoogleAsync(int userId)
        {
            _logger.LogInformation("Pulling events from Google Calendar for User {UserId}", userId);

            var accessToken = await _gmailService.GetAccessTokenAsync(userId);
            var client = CreateClient(accessToken);

            // Fetch events from last month to 6 months ahead using strict RFC 3339 format (UTC)
            var timeMin = DateTime.UtcNow.AddMonths(-1).ToString("yyyy-MM-ddTHH:mm:ssZ", System.Globalization.CultureInfo.InvariantCulture);
            var timeMax = DateTime.UtcNow.AddMonths(6).ToString("yyyy-MM-ddTHH:mm:ssZ", System.Globalization.CultureInfo.InvariantCulture);

            // Encode parameters manually to avoid issues with double escaping or specific characters
            var url = $"{CalendarApiBase}/calendars/primary/events" +
                      $"?timeMin={Uri.EscapeDataString(timeMin)}" +
                      $"&timeMax={Uri.EscapeDataString(timeMax)}" +
                      $"&maxResults=250" +
                      $"&singleEvents=true" +
                      $"&orderBy=startTime";
            
            _logger.LogInformation("Google Calendar Pull URL: {Url}", url);

            var response = await client.GetAsync(url);
            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                _logger.LogError("Google Calendar API Error (Pull): {Status} - {Error}", response.StatusCode, error);
                throw new Exception($"Failed to fetch Google Calendar events: {response.StatusCode} - {error}");
            }

            var responseJson = await response.Content.ReadAsStringAsync();
            var result = JsonSerializer.Deserialize<JsonElement>(responseJson);

            if (!result.TryGetProperty("items", out var itemsProp))
            {
                _logger.LogWarning("Google Calendar response missing 'items': {Response}", responseJson);
                return (0, 0, 0, "No 'items' in response");
            }

            var events = itemsProp.EnumerateArray().ToList();
            _logger.LogInformation("Fetched {Count} events from Google Calendar", events.Count);

            int createdCount = 0, updatedCount = 0, failCount = 0;
            var errorDetails = new StringBuilder();

            foreach (var evt in events)
            {
                try
                {
                    var googleId = evt.GetProperty("id").GetString()!;
                    var summary = evt.TryGetProperty("summary", out var s) ? s.GetString() : "No Subject";
                    var description = evt.TryGetProperty("description", out var d) ? d.GetString() : "";

                    // Parse start time
                    DateTime startTime;
                    if (evt.TryGetProperty("start", out var startProp))
                    {
                        if (startProp.TryGetProperty("dateTime", out var dtProp))
                            startTime = DateTime.Parse(dtProp.GetString()!);
                        else if (startProp.TryGetProperty("date", out var dateProp))
                            startTime = DateTime.Parse(dateProp.GetString()!);
                        else
                            startTime = DateTime.UtcNow;
                    }
                    else startTime = DateTime.UtcNow;

                    // Parse end time
                    DateTime endTime;
                    if (evt.TryGetProperty("end", out var endProp))
                    {
                        if (endProp.TryGetProperty("dateTime", out var dtProp))
                            endTime = DateTime.Parse(dtProp.GetString()!);
                        else if (endProp.TryGetProperty("date", out var dateProp))
                            endTime = DateTime.Parse(dateProp.GetString()!);
                        else
                            endTime = startTime.AddHours(1);
                    }
                    else endTime = startTime.AddHours(1);

                    var location = evt.TryGetProperty("location", out var locProp) ? locProp.GetString() : "";

                    // Check if mapping already exists (using Provider column)
                    var mapping = await _context.CalendarSyncMappings
                        .FirstOrDefaultAsync(m => m.O365EventId == googleId && m.UserId == userId && m.Provider == Provider);

                    if (mapping != null)
                    {
                        // Update existing Activity
                        var activity = await _context.Activities.FindAsync(mapping.ActivityId);
                        if (activity != null)
                        {
                            activity.Subject = summary;
                            activity.Notes = description;
                            activity.StartTime = startTime;
                            activity.EndTime = endTime;
                            activity.Location = location;
                            mapping.LastSyncedAt = DateTime.UtcNow;
                            updatedCount++;
                        }
                    }
                    else
                    {
                        // Create new CRM Activity
                        var activity = new Activity
                        {
                            Subject = summary,
                            Notes = description,
                            StartTime = startTime,
                            EndTime = endTime,
                            Location = location,
                            Priority = "Normal",
                            Type = "Meeting",
                            CreatedAt = DateTime.UtcNow,
                            HasReminder = false
                        };

                        _context.Activities.Add(activity);
                        await _context.SaveChangesAsync(); // Get ID

                        mapping = new CalendarSyncMapping
                        {
                            ActivityId = activity.Id,
                            UserId = userId,
                            O365EventId = googleId,
                            Provider = Provider,
                            SyncDirection = "2Way",
                            LastSyncedAt = DateTime.UtcNow,
                            CreatedAt = DateTime.UtcNow
                        };
                        _context.CalendarSyncMappings.Add(mapping);
                        createdCount++;
                    }
                }
                catch (Exception ex)
                {
                    failCount++;
                    _logger.LogError(ex, "Failed to process Google Calendar event");
                    errorDetails.AppendLine($"Event Error: {ex.Message}");
                }
            }

            await _context.SaveChangesAsync();
            return (createdCount, updatedCount, failCount, errorDetails.ToString());
        }

        // ─────────────────────────────────────────────
        // Helpers
        // ─────────────────────────────────────────────
        private HttpClient CreateClient(string accessToken)
        {
            var client = _httpClientFactory.CreateClient();
            client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", accessToken);
            return client;
        }

        private string MapToGoogleEventJson(Activity activity)
        {
            var start = activity.StartTime;
            var end = activity.EndTime <= start || activity.EndTime == default
                ? start.AddHours(1)
                : activity.EndTime;

            var evt = new
            {
                summary = activity.Subject,
                description = activity.Notes ?? "",
                location = activity.Location ?? "",
                start = new { dateTime = start.ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ", System.Globalization.CultureInfo.InvariantCulture) },
                end   = new { dateTime = end.ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ssZ", System.Globalization.CultureInfo.InvariantCulture) },
                reminders = new
                {
                    useDefault = false,
                    overrides = new[] { new { method = "popup", minutes = 15 } }
                }
            };

            return JsonSerializer.Serialize(evt, new JsonSerializerOptions
            {
                DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
                PropertyNamingPolicy = JsonNamingPolicy.CamelCase
            });
        }
    }
}

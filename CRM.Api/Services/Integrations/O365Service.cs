using CRM.Api.Data;
using CRM.Api.Models.Integrations;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using System.Net.Http.Json;
using System.Text.Json.Serialization;

namespace CRM.Api.Services.Integrations
{
    public class O365Service : IO365Service
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly ITenantContext _tenantContext;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILogger<O365Service> _logger;

        // Default Redirect URI - must match Azure App Registration
        // private const string RedirectUri = "http://localhost:5180/auth/o365/callback";
        
        // Scopes requested
        private const string Scopes = "User.Read Mail.ReadWrite Mail.Send Contacts.ReadWrite Calendars.ReadWrite offline_access";

        public O365Service(
            ApplicationDbContext context, 
            IConfiguration configuration, 
            ITenantContext tenantContext,
            IHttpClientFactory httpClientFactory,
            ILogger<O365Service> logger)
        {
            _context = context;
            _configuration = configuration;
            _tenantContext = tenantContext;
            _httpClientFactory = httpClientFactory;
            _logger = logger;
        }

        // Helper to get settings from Configuration
        private (string ClientId, string ClientSecret, string TenantId) GetGlobalSettings()
        {
            var section = _configuration.GetSection("O365");
            var clientId = section["ClientId"];
            var clientSecret = section["ClientSecret"];
            var tenantId = section["TenantId"] ?? "common";

            if (string.IsNullOrEmpty(clientId) || string.IsNullOrEmpty(clientSecret))
            {
                throw new InvalidOperationException("O365 Global Configuration is missing. Please check appsettings.json.");
            }

            return (clientId, clientSecret, tenantId);
        }

        public async Task<string> GetAuthorizationUrlAsync(int userId, string finalRedirectUrl)
        {
            var settings = GetGlobalSettings();
            var tenant = settings.TenantId;
            var clientId = settings.ClientId;
            var encodedScopes = System.Net.WebUtility.UrlEncode(Scopes);

            // LOGIC: If we are on localhost, use the passed URL (localhost). 
            // If we are in production (any other domain), FORCE the use of the Central Hub URL.
            // This allows us to whitelist ONLY "https://crm.relavocrm.com/auth/o365/callback" in Azure.
            
            string actualRedirectUri;
            if (finalRedirectUrl.Contains("localhost"))
            {
                actualRedirectUri = finalRedirectUrl;
            }
            else
            {
                actualRedirectUri = "https://crm.relavocrm.com/auth/o365/callback";
            }

            var encodedRedirect = System.Net.WebUtility.UrlEncode(actualRedirectUri);
            
            // Pack the original User ID AND the Final Redirect Origin into the 'state'
            // Format: "userId|originalOrigin" -> "5|https://tenant1.relavocrm.com"
            // We need the origin to know where to 'postMessage' back to from the popup
            var originalOrigin = new Uri(finalRedirectUrl).GetLeftPart(UriPartial.Authority);
            var stateRaw = $"{userId}|{originalOrigin}";
            var state = System.Net.WebUtility.UrlEncode(stateRaw);

            return $"https://login.microsoftonline.com/{tenant}/oauth2/v2.0/authorize?" +
                   $"client_id={clientId}" +
                   $"&response_type=code" +
                   $"&redirect_uri={encodedRedirect}" +
                   $"&response_mode=query" +
                   $"&scope={encodedScopes}" +
                   $"&state={state}";
        }

        public async Task<UserIntegration> RedeemCodeAsync(int userId, string code, string requestUrl)
        {
            var settings = GetGlobalSettings();
            var client = _httpClientFactory.CreateClient();

            // Must use the EXACT same URI that was used in the Authorize step!
            string actualRedirectUri;
            if (requestUrl.Contains("localhost"))
            {
                actualRedirectUri = requestUrl;
            }
            else
            {
                actualRedirectUri = "https://crm.relavocrm.com/auth/o365/callback";
            }

            var tokenRequest = new FormUrlEncodedContent(new Dictionary<string, string>
            {
                { "client_id", settings.ClientId },
                { "scope", Scopes },
                { "code", code },
                { "redirect_uri", actualRedirectUri },
                { "grant_type", "authorization_code" },
                { "client_secret", settings.ClientSecret }
            });

            var response = await client.PostAsync($"https://login.microsoftonline.com/{settings.TenantId}/oauth2/v2.0/token", tokenRequest);
            var responseContent = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogError("Token exchange failed: {Error}", responseContent);
                throw new Exception($"Failed to redeem token: {response.StatusCode}");
            }

            var tokenResult = System.Text.Json.JsonSerializer.Deserialize<MicrosoftTokenResponse>(responseContent);

            if (tokenResult == null || string.IsNullOrEmpty(tokenResult.AccessToken))
            {
                throw new Exception("Invalid token response from Microsoft");
            }

            // Save to DB
            var existingIntegration = await _context.UserIntegrations
                .FirstOrDefaultAsync(u => u.UserId == userId && u.Provider == "Office365");

            if (existingIntegration == null)
            {
                existingIntegration = new UserIntegration
                {
                    UserId = userId,
                    Provider = "Office365",
                    CreatedAt = DateTime.UtcNow
                };
                _context.UserIntegrations.Add(existingIntegration);
            }

            // Get User Profile from Graph to verify email
            var email = await GetUserEmailFromGraph(tokenResult.AccessToken);

            existingIntegration.AccessToken = tokenResult.AccessToken; // TODO: Encrypt in production
            existingIntegration.RefreshToken = tokenResult.RefreshToken; // We now definitively have this
            existingIntegration.ExternalUserId = "O365_" + email; // Simplification, ideally use 'sub' claim or graph ID
            existingIntegration.Email = email;
            existingIntegration.TokenExpiresAt = DateTime.UtcNow.AddSeconds(tokenResult.ExpiresIn - 60); // Buffer
            existingIntegration.IsEnabled = true;
            existingIntegration.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return existingIntegration;
        }

        public async Task<string> GetAccessTokenAsync(int userId)
        {
            var integration = await _context.UserIntegrations
                .FirstOrDefaultAsync(u => u.UserId == userId && u.Provider == "Office365");

            if (integration == null || !integration.IsEnabled)
            {
                throw new UnauthorizedAccessException("O365 integration not found or disabled.");
            }

            // check expiry
            if (integration.TokenExpiresAt > DateTime.UtcNow)
            {
                return integration.AccessToken;
            }

            // Refresh Token
            if (string.IsNullOrEmpty(integration.RefreshToken))
            {
                 throw new UnauthorizedAccessException("No refresh token available. Re-connection required.");
            }

            return await RefreshAccessTokenAsync(integration);
        }

        private async Task<string> RefreshAccessTokenAsync(UserIntegration integration)
        {
             var settings = GetGlobalSettings();
             var client = _httpClientFactory.CreateClient();

             var tokenRequest = new FormUrlEncodedContent(new Dictionary<string, string>
             {
                 { "client_id", settings.ClientId },
                 { "scope", Scopes },
                 { "refresh_token", integration.RefreshToken },
                 { "grant_type", "refresh_token" },
                 { "client_secret", settings.ClientSecret }
             });

             var response = await client.PostAsync($"https://login.microsoftonline.com/{settings.TenantId}/oauth2/v2.0/token", tokenRequest);
             var responseContent = await response.Content.ReadAsStringAsync();

             if (!response.IsSuccessStatusCode)
             {
                 _logger.LogError("Token refresh failed: {Error}", responseContent);
                 // Optional: Disable integration if refresh fails (e.g. revoked)
                 // integration.IsEnabled = false;
                 // await _context.SaveChangesAsync();
                 throw new UnauthorizedAccessException("Failed to refresh token from Microsoft");
             }

             var tokenResult = System.Text.Json.JsonSerializer.Deserialize<MicrosoftTokenResponse>(responseContent);
             
             if (tokenResult == null) throw new Exception("Invalid refresh response");

             // Update DB
             integration.AccessToken = tokenResult.AccessToken;
             if (!string.IsNullOrEmpty(tokenResult.RefreshToken))
             {
                 integration.RefreshToken = tokenResult.RefreshToken; // Rolling refresh token
             }
             integration.TokenExpiresAt = DateTime.UtcNow.AddSeconds(tokenResult.ExpiresIn - 60);
             integration.UpdatedAt = DateTime.UtcNow;
             
             await _context.SaveChangesAsync();

             return integration.AccessToken;
        }

        private async Task<string> GetUserEmailFromGraph(string accessToken)
        {
            var client = _httpClientFactory.CreateClient();
            var request = new HttpRequestMessage(HttpMethod.Get, "https://graph.microsoft.com/v1.0/me");
            request.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", accessToken);

            var response = await client.SendAsync(request);
            if (response.IsSuccessStatusCode)
            {
                 var content = await response.Content.ReadAsStringAsync();
                 var json = System.Text.Json.JsonDocument.Parse(content);
                 if (json.RootElement.TryGetProperty("mail", out var mail) && mail.ValueKind != System.Text.Json.JsonValueKind.Null)
                 {
                     return mail.GetString();
                 }
                 if (json.RootElement.TryGetProperty("userPrincipalName", out var upn))
                 {
                     return upn.GetString();
                 }
            }
            return "unknown_o365_user";
        }

        public async Task DisconnectAsync(int userId)
        {
            var integration = await _context.UserIntegrations
                .FirstOrDefaultAsync(u => u.UserId == userId && u.Provider == "Office365");
            
            if (integration != null)
            {
                _context.UserIntegrations.Remove(integration);
                await _context.SaveChangesAsync();
            }
        }

        public async Task<O365ConnectionStatus> GetConnectionStatusAsync(int userId)
        {
            var integration = await _context.UserIntegrations
                .FirstOrDefaultAsync(u => u.UserId == userId && u.Provider == "Office365" && u.IsEnabled);
            
            return new O365ConnectionStatus
            {
                IsConnected = integration != null,
                Email = integration?.Email
            };
        }

        private class MicrosoftTokenResponse
        {
            [JsonPropertyName("access_token")]
            public string AccessToken { get; set; }

            [JsonPropertyName("refresh_token")]
            public string RefreshToken { get; set; }

            [JsonPropertyName("expires_in")]
            public int ExpiresIn { get; set; }

            [JsonPropertyName("token_type")]
            public string TokenType { get; set; }
        }
    }
}

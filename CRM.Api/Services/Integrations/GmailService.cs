using CRM.Api.Data;
using CRM.Api.Models.Integrations;
using Microsoft.EntityFrameworkCore;
using System.Text.Json.Serialization;

namespace CRM.Api.Services.Integrations
{
    public class GmailService : IGmailService
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly ITenantContext _tenantContext;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly ILogger<GmailService> _logger;

        private const string Provider = "Google";

        // Google OAuth2 endpoints
        private const string AuthEndpoint = "https://accounts.google.com/o/oauth2/v2/auth";
        private const string TokenEndpoint = "https://oauth2.googleapis.com/token";
        private const string UserInfoEndpoint = "https://www.googleapis.com/oauth2/v3/userinfo";

        // Scopes: read/send Gmail + read contacts + read/write calendar
        private const string Scopes =
            "openid email profile " +
            "https://www.googleapis.com/auth/gmail.readonly " +
            "https://www.googleapis.com/auth/gmail.send " +
            "https://www.googleapis.com/auth/contacts.readonly " +
            "https://www.googleapis.com/auth/calendar";

        public GmailService(
            ApplicationDbContext context,
            IConfiguration configuration,
            ITenantContext tenantContext,
            IHttpClientFactory httpClientFactory,
            ILogger<GmailService> logger)
        {
            _context = context;
            _configuration = configuration;
            _tenantContext = tenantContext;
            _httpClientFactory = httpClientFactory;
            _logger = logger;
        }

        private (string ClientId, string ClientSecret) GetSettings()
        {
            var section = _configuration.GetSection("Gmail");
            var clientId = section["ClientId"];
            var clientSecret = section["ClientSecret"];

            if (string.IsNullOrEmpty(clientId) || string.IsNullOrEmpty(clientSecret))
                throw new InvalidOperationException("Gmail configuration is missing. Check appsettings.json [Gmail:ClientId] and [Gmail:ClientSecret].");

            return (clientId, clientSecret);
        }

        public Task<string> GetAuthorizationUrlAsync(int userId, string redirectUrl)
        {
            var settings = GetSettings();

            // Use the exact redirectUrl passed from the frontend/controller
            string actualRedirectUri = redirectUrl;

            // Optional: If production is strictly enforced, you can override here, but
            // for local dev, we must use what was sent (e.g., http://localhost:5180/auth/gmail/callback)
            if (!redirectUrl.Contains("localhost") && !redirectUrl.Contains("127.0.0.1"))
            {
                 // actualRedirectUri = "https://crm.relavocrm.com/auth/gmail/callback"; // Uncomment for prod
            }

            var encodedRedirect = System.Net.WebUtility.UrlEncode(actualRedirectUri);
            var encodedScopes = System.Net.WebUtility.UrlEncode(Scopes);

            // Pack userId and original origin into state (same pattern as O365)
            var originalOrigin = new Uri(redirectUrl).GetLeftPart(UriPartial.Authority);
            var state = System.Net.WebUtility.UrlEncode($"{userId}|{originalOrigin}");

            var url = $"{AuthEndpoint}" +
                      $"?client_id={settings.ClientId}" +
                      $"&redirect_uri={encodedRedirect}" +
                      $"&response_type=code" +
                      $"&scope={encodedScopes}" +
                      $"&access_type=offline" +   // Required to get refresh_token
                      $"&prompt=consent" +         // Force consent so refresh_token is always returned
                      $"&state={state}";

            return Task.FromResult(url);
        }

        public async Task<UserIntegration> RedeemCodeAsync(int userId, string code, string requestUrl)
        {
            var settings = GetSettings();
            var client = _httpClientFactory.CreateClient();

            string actualRedirectUri = requestUrl;
            
            if (!requestUrl.Contains("localhost") && !requestUrl.Contains("127.0.0.1"))
            {
                 // actualRedirectUri = "https://crm.relavocrm.com/auth/gmail/callback"; // Uncomment for prod
            }

            var tokenRequest = new FormUrlEncodedContent(new Dictionary<string, string>
            {
                { "code", code },
                { "client_id", settings.ClientId },
                { "client_secret", settings.ClientSecret },
                { "redirect_uri", actualRedirectUri },
                { "grant_type", "authorization_code" }
            });

            var response = await client.PostAsync(TokenEndpoint, tokenRequest);
            var responseContent = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogError("Gmail token exchange failed: {Error}", responseContent);
                throw new Exception($"Failed to redeem Gmail token: {response.StatusCode}");
            }

            var tokenResult = System.Text.Json.JsonSerializer.Deserialize<GoogleTokenResponse>(responseContent);

            if (tokenResult == null || string.IsNullOrEmpty(tokenResult.AccessToken))
                throw new Exception("Invalid token response from Google");

            // Fetch user email from Google
            var email = await GetUserEmailAsync(tokenResult.AccessToken);

            // Upsert integration row (Provider-aware, supports both O365 + Gmail simultaneously)
            var integration = await _context.UserIntegrations
                .FirstOrDefaultAsync(u => u.UserId == userId && u.Provider == Provider);

            if (integration == null)
            {
                integration = new UserIntegration
                {
                    UserId = userId,
                    Provider = Provider,
                    CreatedAt = DateTime.UtcNow
                };
                _context.UserIntegrations.Add(integration);
            }

            integration.AccessToken = tokenResult.AccessToken;
            integration.RefreshToken = tokenResult.RefreshToken ?? integration.RefreshToken; // Keep existing if null
            integration.Email = email;
            integration.ExternalUserId = "Gmail_" + email;
            integration.TokenExpiresAt = DateTime.UtcNow.AddSeconds((tokenResult.ExpiresIn ?? 3600) - 60);
            integration.IsEnabled = true;
            integration.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return integration;
        }

        public async Task<string> GetAccessTokenAsync(int userId)
        {
            var integration = await _context.UserIntegrations
                .FirstOrDefaultAsync(u => u.UserId == userId && u.Provider == Provider);

            if (integration == null || !integration.IsEnabled)
                throw new UnauthorizedAccessException("Gmail integration not found or disabled.");

            if (integration.TokenExpiresAt > DateTime.UtcNow)
                return integration.AccessToken!;

            if (string.IsNullOrEmpty(integration.RefreshToken))
                throw new UnauthorizedAccessException("No Gmail refresh token. Please reconnect.");

            return await RefreshAccessTokenAsync(integration);
        }

        private async Task<string> RefreshAccessTokenAsync(UserIntegration integration)
        {
            var settings = GetSettings();
            var client = _httpClientFactory.CreateClient();

            var tokenRequest = new FormUrlEncodedContent(new Dictionary<string, string>
            {
                { "client_id", settings.ClientId },
                { "client_secret", settings.ClientSecret },
                { "refresh_token", integration.RefreshToken! },
                { "grant_type", "refresh_token" }
            });

            var response = await client.PostAsync(TokenEndpoint, tokenRequest);
            var responseContent = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogError("Gmail token refresh failed: {Error}", responseContent);
                throw new UnauthorizedAccessException("Failed to refresh Gmail token. Please reconnect.");
            }

            var tokenResult = System.Text.Json.JsonSerializer.Deserialize<GoogleTokenResponse>(responseContent);
            if (tokenResult == null) throw new Exception("Invalid Gmail refresh response");

            integration.AccessToken = tokenResult.AccessToken;
            // Google may not return a new refresh_token on refresh — keep the old one
            if (!string.IsNullOrEmpty(tokenResult.RefreshToken))
                integration.RefreshToken = tokenResult.RefreshToken;

            integration.TokenExpiresAt = DateTime.UtcNow.AddSeconds((tokenResult.ExpiresIn ?? 3600) - 60);
            integration.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return integration.AccessToken!;
        }

        private async Task<string> GetUserEmailAsync(string accessToken)
        {
            var client = _httpClientFactory.CreateClient();
            var request = new HttpRequestMessage(HttpMethod.Get, UserInfoEndpoint);
            request.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", accessToken);

            var response = await client.SendAsync(request);
            if (response.IsSuccessStatusCode)
            {
                var content = await response.Content.ReadAsStringAsync();
                var json = System.Text.Json.JsonDocument.Parse(content);
                if (json.RootElement.TryGetProperty("email", out var email))
                    return email.GetString() ?? "unknown_gmail_user";
            }
            return "unknown_gmail_user";
        }

        public async Task DisconnectAsync(int userId)
        {
            var integration = await _context.UserIntegrations
                .FirstOrDefaultAsync(u => u.UserId == userId && u.Provider == Provider);

            if (integration != null)
            {
                _context.UserIntegrations.Remove(integration);
                await _context.SaveChangesAsync();
            }
        }

        public async Task<GmailConnectionStatus> GetConnectionStatusAsync(int userId)
        {
            var integration = await _context.UserIntegrations
                .FirstOrDefaultAsync(u => u.UserId == userId && u.Provider == Provider && u.IsEnabled);

            return new GmailConnectionStatus
            {
                IsConnected = integration != null,
                Email = integration?.Email
            };
        }

        // DTO for Google token responses
        private class GoogleTokenResponse
        {
            [JsonPropertyName("access_token")]
            public string? AccessToken { get; set; }

            [JsonPropertyName("refresh_token")]
            public string? RefreshToken { get; set; }

            [JsonPropertyName("expires_in")]
            public int? ExpiresIn { get; set; }

            [JsonPropertyName("token_type")]
            public string? TokenType { get; set; }

            [JsonPropertyName("id_token")]
            public string? IdToken { get; set; }
        }
    }
}

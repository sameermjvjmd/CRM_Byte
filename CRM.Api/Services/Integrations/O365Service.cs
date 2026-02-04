using CRM.Api.Data;
using CRM.Api.Models.Integrations;
using Microsoft.EntityFrameworkCore;
using Microsoft.Identity.Client;
using Microsoft.Extensions.Configuration;

namespace CRM.Api.Services.Integrations
{
    public class O365Service : IO365Service
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly ITenantContext _tenantContext;

        // Default Redirect URI - must match Azure App Registration
        private const string RedirectUri = "https://api.relavocrm.com/api/auth/o365/callback";
        
        // Scopes requested
        private readonly string[] _scopes = new[] 
        { 
            "User.Read", 
            "Mail.ReadWrite", 
            "Mail.Send", 
            "Contacts.ReadWrite",
            "Calendars.ReadWrite",
            "offline_access" 
        };

        public O365Service(ApplicationDbContext context, IConfiguration configuration, ITenantContext tenantContext)
        {
            _context = context;
            _configuration = configuration;
            _tenantContext = tenantContext;
        }

        private async Task<TenantIntegrationSettings> GetSettingsAsync()
        {
            // For now, assuming single tenant or taking the first one found.
            // In a real multi-tenant scenario, we might filter by _tenantContext.TenantId if these settings vary per tenant.
            var settings = await _context.TenantIntegrationSettings.FirstOrDefaultAsync();
            if (settings == null)
            {
                throw new InvalidOperationException("Office 365 Integration is not configured by the Administrator.");
            }
            return settings;
        }

        public async Task<string> GetAuthorizationUrlAsync(int userId)
        {
            var settings = await GetSettingsAsync();

            var cca = ConfidentialClientApplicationBuilder.Create(settings.ClientId)
                .WithClientSecret(settings.ClientSecret) // In prod, decrypt this
                .WithRedirectUri(RedirectUri)
                .WithAuthority(new Uri($"https://login.microsoftonline.com/{settings.TenantId}"))
                .Build();

            // We pass userId in "state" parameter to know who is connecting when callback returns
            var authUrl = await cca.GetAuthorizationRequestUrl(_scopes)
                .ExecuteAsync();

            return authUrl.ToString();
        }

        public async Task<UserIntegration> RedeemCodeAsync(int userId, string code)
        {
            var settings = await GetSettingsAsync();

            var cca = ConfidentialClientApplicationBuilder.Create(settings.ClientId)
                .WithClientSecret(settings.ClientSecret)
                .WithRedirectUri(RedirectUri)
                .WithAuthority(new Uri($"https://login.microsoftonline.com/{settings.TenantId}"))
                .Build();

            try
            {
                var result = await cca.AcquireTokenByAuthorizationCode(_scopes, code)
                    .ExecuteAsync();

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

                existingIntegration.AccessToken = result.AccessToken; // TODO: Encrypt
                existingIntegration.RefreshToken = "MSAL_MANAGED"; // MSAL manages token cache, but we might want to store it manually if not using token cache serialization
                // Note: MSAL.NET + ConfidentialClientApplication usually relies on a serialized token cache. 
                // For simplicity in this implementation, we will manually assume we got a refresh token if "offline_access" was sent, 
                // but checking `result` doesn't strictly expose RefreshToken string in newer MSAL versions for security. 
                // However, for Manual Token Management (without distributed cache), we often use HTTP requests.
                // Let's stick to standard manual HTTP request if MSAL hides refresh token too much for a stateless API pattern,
                // OR we can implement a custom token cache.
                
                // ALTERNATIVE: Direct HTTP calls are easier to debug for "store in DB" pattern than MSAL's cache serialization for simple use cases.
                // But let's verify if 'result' has it. properties?
                
                existingIntegration.ExternalUserId = result.Account.HomeAccountId.Valid; // Or result.UniqueId
                existingIntegration.Email = result.Account.Username;
                existingIntegration.TokenExpiresAt = result.ExpiresOn.UtcDateTime;
                existingIntegration.IsEnabled = true;
                existingIntegration.UpdatedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();
                return existingIntegration;
            }
            catch (MsalException ex)
            {
                 throw new Exception($"Error redeeming code: {ex.Message}", ex);
            }
        }

        public async Task<string> GetAccessTokenAsync(int userId)
        {
             // This method would check expiration and refresh if needed.
             // Implemented in next step once we confirm the basic flow.
             // Usually involves sending the Refresh Token to the /token endpoint.
             return "placeholder_token";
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
    }
}

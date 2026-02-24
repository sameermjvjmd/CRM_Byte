using CRM.Api.Models.Integrations;

namespace CRM.Api.Services.Integrations
{
    public interface IGmailService
    {
        /// <summary>
        /// Generates the Google OAuth authorization URL for the user to grant access.
        /// </summary>
        Task<string> GetAuthorizationUrlAsync(int userId, string redirectUrl);

        /// Exchanges the authorization code for access and refresh tokens.
        /// Saves the tokens to the UserIntegration table with Provider = "Google".
        /// </summary>
        Task<UserIntegration> RedeemCodeAsync(int userId, string code, string redirectUrl);

        /// <summary>
        /// Gets a valid access token for the user, auto-refreshing if expired.
        /// </summary>
        Task<string> GetAccessTokenAsync(int userId);

        /// <summary>
        /// Disconnects the user from Gmail and removes stored tokens.
        /// </summary>
        Task DisconnectAsync(int userId);

        /// <summary>
        /// Returns the current Gmail connection status for the user.
        /// </summary>
        Task<GmailConnectionStatus> GetConnectionStatusAsync(int userId);
    }

    public class GmailConnectionStatus
    {
        public bool IsConnected { get; set; }
        public string? Email { get; set; }
    }
}

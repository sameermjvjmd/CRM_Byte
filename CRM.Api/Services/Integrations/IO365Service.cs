using CRM.Api.Models.Integrations;

namespace CRM.Api.Services.Integrations
{
    public interface IO365Service
    {
        /// <summary>
        /// Generates the Microsoft OAuth login URL for the user to authorize the app.
        /// </summary>
        /// <summary>
        /// Generates the Microsoft OAuth login URL for the user to authorize the app.
        /// </summary>
        Task<string> GetAuthorizationUrlAsync(int userId, string redirectUrl);

        /// <summary>
        /// Exchanges the authorization code for an access token and access refresh token.
        /// Saves the tokens to the UserIntegration table.
        /// </summary>
        Task<UserIntegration> RedeemCodeAsync(int userId, string code, string redirectUrl);

        /// <summary>
        /// Gets a valid access token for the user, refreshing it if necessary.
        /// </summary>
        Task<string> GetAccessTokenAsync(int userId);

        /// <summary>
        /// Disconnects the user from Office 365.
        /// </summary>
        Task DisconnectAsync(int userId);

        Task<O365ConnectionStatus> GetConnectionStatusAsync(int userId);
    }

    public class O365ConnectionStatus
    {
        public bool IsConnected { get; set; }
        public string? Email { get; set; }
    }
}

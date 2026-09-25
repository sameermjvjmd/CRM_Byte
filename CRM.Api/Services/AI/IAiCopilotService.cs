using System.Threading.Tasks;

namespace CRM.Api.Services.AI
{
    public interface IAiCopilotService
    {
        /// <summary>
        /// Processes a natural language prompt from the user, considering the provided context data.
        /// </summary>
        /// <param name="prompt">The user's input message.</param>
        /// <param name="contextData">JSON string containing context about the user's current page or role.</param>
        /// <returns>Markdown formatted AI response.</returns>
        Task<string> ProcessQueryAsync(string prompt, string contextData);
    }
}

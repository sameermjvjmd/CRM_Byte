using System;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace CRM.Api.Services.AI
{
    public class GeminiCopilotService : IAiCopilotService
    {
        private readonly string _apiKey;
        private readonly string _modelName;
        private readonly IHttpClientFactory _httpClientFactory;

        public GeminiCopilotService(string apiKey, string modelName, IHttpClientFactory httpClientFactory)
        {
            _apiKey = apiKey;
            _modelName = modelName;
            _httpClientFactory = httpClientFactory;
        }

        public async Task<string> ProcessQueryAsync(string prompt, string contextData)
        {
            if (string.IsNullOrWhiteSpace(_apiKey) || _apiKey == "YOUR_GEMINI_API_KEY_HERE")
            {
                return "Error: Gemini API key is not configured. Please add your key to appsettings.json.";
            }

            try
            {
                var client = _httpClientFactory.CreateClient();
                var url = $"https://generativelanguage.googleapis.com/v1beta/models/{_modelName}:generateContent?key={_apiKey}";

                // Build a combined prompt including system instructions and context
                var combinedPrompt = $@"You are Relavo CRM's AI Assistant. Your job is to assist the user based on the context data they provide. 
You act as a smart assistant built directly into the CRM. You can help users manage their customer relationships, streamline sales processes, navigate the platform efficiently, summarize data, draft emails, and analyze trends. 
Be concise, professional, and format your response in markdown.

CONTEXT DATA:
{contextData}

USER PROMPT:
{prompt}";

                var requestBody = new
                {
                    contents = new[]
                    {
                        new
                        {
                            parts = new[]
                            {
                                new { text = combinedPrompt }
                            }
                        }
                    }
                };

                var jsonContent = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json");

                var response = await client.PostAsync(url, jsonContent);
                var responseString = await response.Content.ReadAsStringAsync();

                if (!response.IsSuccessStatusCode)
                {
                    return $"Error from Gemini API: {response.StatusCode} - {responseString}";
                }

                // Parse the response
                using var jsonDoc = JsonDocument.Parse(responseString);
                var root = jsonDoc.RootElement;
                
                if (root.TryGetProperty("candidates", out var candidates) && candidates.GetArrayLength() > 0)
                {
                    var firstCandidate = candidates[0];
                    if (firstCandidate.TryGetProperty("content", out var content) && 
                        content.TryGetProperty("parts", out var parts) && 
                        parts.GetArrayLength() > 0)
                    {
                        var textProperty = parts[0].GetProperty("text");
                        return textProperty.GetString() ?? "Empty response from Gemini.";
                    }
                }

                return "Error parsing response from Gemini.";
            }
            catch (Exception ex)
            {
                return $"Exception occurred while calling Gemini: {ex.Message}";
            }
        }
    }
}

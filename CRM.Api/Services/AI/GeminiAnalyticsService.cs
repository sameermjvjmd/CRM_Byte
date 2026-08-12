using System;
using System.Net.Http;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using System.Collections.Generic;
using CRM.Api.DTOs.Reporting;

namespace CRM.Api.Services.AI
{
    public class GeminiAnalyticsService : IAiAnalyticsService
    {
        private readonly string _apiKey;
        private readonly string _modelName;
        private readonly IHttpClientFactory _httpClientFactory;

        public GeminiAnalyticsService(string apiKey, string modelName, IHttpClientFactory httpClientFactory)
        {
            _apiKey = apiKey;
            _modelName = modelName;
            _httpClientFactory = httpClientFactory;
        }

        public async Task<ReportRunRequestDto> GenerateReportConfigAsync(string prompt, int tenantId)
        {
            if (string.IsNullOrWhiteSpace(_apiKey) || _apiKey == "YOUR_GEMINI_API_KEY_HERE")
            {
                throw new Exception("Gemini API key is not configured.");
            }

            var client = _httpClientFactory.CreateClient();
            var url = $"https://generativelanguage.googleapis.com/v1beta/models/{_modelName}:generateContent?key={_apiKey}";

            var systemPrompt = @"You are a CRM Data Analyst AI. 
Your job is to translate user natural language queries into a JSON object that matches our ReportRunRequestDto structure.
Available Categories: 'Opportunities', 'Contacts', 'Companies', 'Activities'.
Valid Columns for Opportunities: 'Id', 'Name', 'Stage', 'Amount', 'Probability', 'ExpectedCloseDate', 'UserId', 'CompanyId', 'CreatedAt', 'Status'.
Valid Columns for Contacts: 'Id', 'FirstName', 'LastName', 'Email', 'Phone', 'CompanyId', 'Status', 'CreatedAt'.
Valid Columns for Activities: 'Id', 'Type', 'Subject', 'Status', 'DueDate', 'UserId', 'ContactId'.

Output ONLY valid JSON representing a ReportRunRequestDto. Do not include markdown blocks like ```json or explanations.

Example JSON output:
{
  ""Category"": ""Opportunities"",
  ""Columns"": [""Name"", ""Stage"", ""Amount"", ""ExpectedCloseDate""],
  ""Filters"": [
    {
      ""Field"": ""Stage"",
      ""Operator"": ""equals"",
      ""Value"": ""Closed Won""
    }
  ],
  ""Sorting"": {
    ""Field"": ""Amount"",
    ""Direction"": ""desc""
  },
  ""Page"": 1,
  ""PageSize"": 50
}";

            var combinedPrompt = $"{systemPrompt}\n\nUSER PROMPT: {prompt}";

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

            var jsonRequest = JsonSerializer.Serialize(requestBody);
            var content = new StringContent(jsonRequest, System.Text.Encoding.UTF8, "application/json");

            var response = await client.PostAsync(url, content);
            if (!response.IsSuccessStatusCode)
            {
                var error = await response.Content.ReadAsStringAsync();
                throw new Exception($"Gemini API returned an error: {response.StatusCode} - {error}");
            }

            var responseJson = await response.Content.ReadAsStringAsync();
            using var document = JsonDocument.Parse(responseJson);
            
            var textResponse = document.RootElement
                .GetProperty("candidates")[0]
                .GetProperty("content")
                .GetProperty("parts")[0]
                .GetProperty("text")
                .GetString();

            if (string.IsNullOrWhiteSpace(textResponse))
            {
                throw new Exception("Empty response from AI.");
            }

            // Cleanup potential markdown formatting
            textResponse = textResponse.Replace("```json", "").Replace("```", "").Trim();

            try
            {
                var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
                var dto = JsonSerializer.Deserialize<ReportRunRequestDto>(textResponse, options);
                
                if (dto == null || string.IsNullOrEmpty(dto.Category))
                {
                    throw new Exception("AI generated an invalid report configuration.");
                }

                return dto;
            }
            catch (JsonException ex)
            {
                throw new Exception($"Failed to parse AI output into JSON: {ex.Message}. Output was: {textResponse}");
            }
        }
    }
}

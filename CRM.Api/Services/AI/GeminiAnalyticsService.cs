using System;
using System.Net.Http;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.Tasks;
using System.Collections.Generic;
using CRM.Api.DTOs.Reporting;

namespace CRM.Api.Services.AI
{
    // Extended DTO returned by Gemini — includes meta for UI
    public class AiReportConfigDto : ReportRunRequestDto
    {
        [JsonPropertyName("ChartSuggestion")]
        public string ChartSuggestion { get; set; } = "table"; // table | bar | pie | line | kpi

        [JsonPropertyName("ChartLabelColumn")]
        public string? ChartLabelColumn { get; set; }

        [JsonPropertyName("ChartValueColumn")]
        public string? ChartValueColumn { get; set; }

        [JsonPropertyName("Title")]
        public string Title { get; set; } = "AI Report";

        [JsonPropertyName("Summary")]
        public string Summary { get; set; } = "";
    }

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
                throw new Exception("Gemini API key is not configured.");

            var client = _httpClientFactory.CreateClient();
            var url = $"https://generativelanguage.googleapis.com/v1beta/models/{_modelName}:generateContent?key={_apiKey}";

            var systemPrompt = @"You are a CRM Data Analyst AI for Relavo CRM.
Your job is to translate user natural language queries into a structured JSON report config.

## Available Categories and Columns:

**Contacts** — FirstName, LastName, Email, Phone, Status, Company, City, Country, LeadSource, LeadScore, CreatedAt
**Companies** — Name, Industry, City, Country, Phone, AnnualRevenue, EmployeeCount, CreatedAt
**Opportunities** — Name, Stage, Amount, Probability, ExpectedCloseDate, Owner, Company, Type, Source, CreatedAt
**Activities** — Subject, Type, StartTime, IsCompleted, Contact, CreatedAt
**Invoices** — InvoiceNumber, Amount, Status, IssueDate, DueDate, Company, Contact, CreatedAt
**Quotes** — Subject, QuoteNumber, Status, Company, Contact, CreatedAt
**Tickets** — Subject, Status, Priority, Contact, AssignedToUser, CreatedAt
**Products** — Name, SKU, Category, Price, Currency, IsActive, CreatedAt
**Campaigns** — Name, Type, Status, RecipientCount, SentCount, DeliveredCount, OpenCount, CreatedAt
**Payments** — Amount, PaymentMethod, ReferenceNumber, PaymentDate, CreatedAt
**Subscriptions** — Status, BillingFrequency, Price, StartDate, EndDate, Company, Contact, CreatedAt
**Users** — FullName, Email, Role, IsActive, LastLogin, CreatedAt

## Query Mapping Rules:
1. Map user intent to exactly one Category from the list above.
2. 'last' / 'latest' / 'most recent' / 'newest' → Sorting.Field='CreatedAt', Direction='desc', PageSize=1 or requested N.
3. 'this month' → add Filter: Field='CreatedAt', Operator='greater_than', Value=first day of current month.
4. When grouping/counting is implied (e.g. 'by stage', 'by status'), pick relevant columns to represent distribution.
5. For financial data (Amount, Price), suggest ChartSuggestion='bar'.
6. For status/category breakdowns, suggest ChartSuggestion='pie'.
7. For lists of records, suggest ChartSuggestion='table'.
8. For single record or summary, suggest ChartSuggestion='kpi'.
9. For trends over time, suggest ChartSuggestion='line'.

## Output Format:
Output ONLY valid JSON with no markdown or explanations. The JSON must follow this exact schema:
{
  ""Category"": ""<Category>"",
  ""Columns"": [""col1"", ""col2"", ...],
  ""Filters"": [ { ""Field"": ""<field>"", ""Operator"": ""equals|contains|starts_with|greater_than|less_than"", ""Value"": ""<value>"" } ],
  ""Sorting"": { ""Field"": ""<field>"", ""Direction"": ""asc|desc"" },
  ""Page"": 1,
  ""PageSize"": 10,
  ""ChartSuggestion"": ""table|bar|pie|line|kpi"",
  ""ChartLabelColumn"": ""<label column name>"",
  ""ChartValueColumn"": ""<numeric column name>"",
  ""Title"": ""<short descriptive title for this report>"",
  ""Summary"": ""<one sentence summary of what this report shows>""
}

## Examples:
User: 'which is the last created invoice?'
→ { ""Category"": ""Invoices"", ""Columns"": [""InvoiceNumber"",""Amount"",""Status"",""Company"",""DueDate"",""CreatedAt""], ""Filters"": [], ""Sorting"": { ""Field"": ""CreatedAt"", ""Direction"": ""desc"" }, ""Page"": 1, ""PageSize"": 1, ""ChartSuggestion"": ""kpi"", ""ChartLabelColumn"": ""InvoiceNumber"", ""ChartValueColumn"": ""Amount"", ""Title"": ""Latest Invoice"", ""Summary"": ""The most recently created invoice in the system."" }

User: 'show opportunities by stage'
→ { ""Category"": ""Opportunities"", ""Columns"": [""Name"",""Stage"",""Amount"",""Company"",""Probability""], ""Filters"": [], ""Sorting"": { ""Field"": ""Amount"", ""Direction"": ""desc"" }, ""Page"": 1, ""PageSize"": 50, ""ChartSuggestion"": ""bar"", ""ChartLabelColumn"": ""Stage"", ""ChartValueColumn"": ""Amount"", ""Title"": ""Opportunities by Stage"", ""Summary"": ""All opportunities grouped and sorted by pipeline stage."" }

User: 'tickets by priority'
→ { ""Category"": ""Tickets"", ""Columns"": [""Subject"",""Priority"",""Status"",""Contact"",""CreatedAt""], ""Filters"": [], ""Sorting"": { ""Field"": ""Priority"", ""Direction"": ""asc"" }, ""Page"": 1, ""PageSize"": 50, ""ChartSuggestion"": ""pie"", ""ChartLabelColumn"": ""Priority"", ""ChartValueColumn"": """", ""Title"": ""Tickets by Priority"", ""Summary"": ""Support tickets distributed by priority level."" }";

            var combinedPrompt = $"{systemPrompt}\n\nUSER PROMPT: {prompt}";

            var requestBody = new
            {
                contents = new[]
                {
                    new
                    {
                        parts = new[] { new { text = combinedPrompt } }
                    }
                },
                generationConfig = new { temperature = 0.1, maxOutputTokens = 1024, response_mime_type = "application/json" }
            };

            var jsonContent = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json");
            var response = await client.PostAsync(url, jsonContent);
            var responseString = await response.Content.ReadAsStringAsync();

            if (!response.IsSuccessStatusCode)
                throw new Exception($"Gemini API returned an error: {response.StatusCode} - {responseString}");

            using var doc = JsonDocument.Parse(responseString);
            var text = doc.RootElement
                .GetProperty("candidates")[0]
                .GetProperty("content")
                .GetProperty("parts")[0]
                .GetProperty("text")
                .GetString() ?? "";

            // Strip markdown code fences if present
            text = text.Trim();
            if (text.StartsWith("```")) text = text.Substring(text.IndexOf('\n') + 1);
            if (text.EndsWith("```")) text = text.Substring(0, text.LastIndexOf("```"));
            text = text.Trim();

            var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
            var config = JsonSerializer.Deserialize<AiReportConfigDto>(text, options)
                ?? throw new Exception("Failed to parse AI response as report config.");

            return config;
        }
    }
}

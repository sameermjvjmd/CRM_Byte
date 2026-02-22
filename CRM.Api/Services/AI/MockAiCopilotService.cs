using System;
using System.Threading.Tasks;

namespace CRM.Api.Services.AI
{
    public class MockAiCopilotService : IAiCopilotService
    {
        public async Task<string> ProcessQueryAsync(string prompt, string contextData)
        {
            // Simulate network/LLM processing delay
            await Task.Delay(1500);

            var lowerPrompt = prompt.ToLowerInvariant();

            // Mock keyword-based responses
            if (lowerPrompt.Contains("hello") || lowerPrompt.Contains("hi"))
            {
                return "Hello! I am your AI CRM Copilot. How can I help you manage your sales, marketing, or support today?";
            }
            
            if (lowerPrompt.Contains("ticket") || lowerPrompt.Contains("support"))
            {
                return "Based on your open tickets, you currently have **3 High Priority** escalations that need attention today. Would you like me to pull up the details for the `Connection Timeout` ticket from ByteSymphony?";
            }

            if (lowerPrompt.Contains("pipeline") || lowerPrompt.Contains("forecast"))
            {
                return "Your current pipeline has **$50,000** in Open Deals. You have 1 deal in the *Proposal* stage. Historically, deals in this stage have a 60% chance of closing within 14 days.";
            }

            if (lowerPrompt.Contains("draft") || lowerPrompt.Contains("email"))
            {
                return @"Here is a drafted email based on your recent activity:

***

**Subject:** Follow-up on our recent discussion regarding CRM Implementation

Hi Sameer,

I hope you're having a great week! I'm following up on our introductory call regarding the Enterprise CRM implementation for your 100 users. 

I've put together the proposal document as requested. Let me know when you have a moment to review it together.

Best regards,  
System Administrator

***

Would you like me to open the Email composer with this draft?";
            }

            if (lowerPrompt.Contains("context") || lowerPrompt.Contains("where am i"))
            {
                return $"I can see what you are currently looking at! Here is the raw context data my system received: \n```json\n{contextData}\n```";
            }

            // Fallback response
            return "I am currently running in **Mock Mode**, so I don't have a real LLM brain connected right now! \n\nHowever, the UI and API routing are fully functional. To make me smart, simply swap my `MockAiCopilotService` out for an `OpenAiCopilotService` in the backend `Program.cs`!";
        }
    }
}

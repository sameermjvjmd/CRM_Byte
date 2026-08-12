using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using CRM.Api.Data;
using CRM.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Services.AI
{
    public interface IAIDealIntelligenceService
    {
        Task<AIDashboardDto> GetDashboardDataAsync();
        Task<List<AIDealRecommendationDto>> GetDealRecommendationsAsync();
        Task<List<AIChurnRiskDto>> GetChurnRiskAccountsAsync();
        int CalculateWinProbability(Opportunity opp, int activityCount);
    }

    public class AIDashboardDto
    {
        public decimal NominalPipelineTotal { get; set; }
        public decimal RiskAdjustedPipelineTotal { get; set; }
        public int TotalOpenDeals { get; set; }
        public int HighProbabilityDealsCount { get; set; }
        public int AtRiskDealsCount { get; set; }
        public int FlaggedChurnRiskAccountsCount { get; set; }
        public List<AIDealRecommendationDto> Recommendations { get; set; } = new();
        public List<AIDealRiskDto> ScoredDeals { get; set; } = new();
        public List<AIChurnRiskDto> ChurnRisks { get; set; } = new();
    }

    public class AIDealRecommendationDto
    {
        public int OpportunityId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string CustomerName { get; set; } = string.Empty;
        public decimal Amount { get; set; }
        public string Currency { get; set; } = "₹";
        public string Stage { get; set; } = string.Empty;
        public int WinProbability { get; set; }
        public string Priority { get; set; } = "High"; // High, Medium, Low
        public string RecommendationText { get; set; } = string.Empty;
        public string ActionType { get; set; } = "Call"; // Call, Email, Discount, Meeting
        public int InactiveDays { get; set; }
    }

    public class AIDealRiskDto
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string CustomerName { get; set; } = string.Empty;
        public decimal Value { get; set; }
        public string Currency { get; set; } = "₹";
        public string Stage { get; set; } = string.Empty;
        public int WinProbability { get; set; }
        public decimal RiskAdjustedValue { get; set; }
        public string RiskLevel { get; set; } = "Low"; // High, Medium, Low
        public DateTime? ExpectedCloseDate { get; set; }
        public int StagnantDays { get; set; }
    }

    public class AIChurnRiskDto
    {
        public int ContactId { get; set; }
        public string ContactName { get; set; } = string.Empty;
        public string CompanyName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public double SentimentScore { get; set; } // -1.0 to +1.0
        public string RiskLevel { get; set; } = "Low Risk"; // Critical Risk, Moderate Risk, Low Risk
        public int OpenTicketsCount { get; set; }
        public string PrimaryConcern { get; set; } = string.Empty;
        public string SuggestedAction { get; set; } = string.Empty;
    }

    public class AIDealIntelligenceService : IAIDealIntelligenceService
    {
        private readonly ApplicationDbContext _context;

        public AIDealIntelligenceService(ApplicationDbContext context)
        {
            _context = context;
        }

        public int CalculateWinProbability(Opportunity opp, int activityCount)
        {
            int baseProbability = opp.Stage?.ToLower() switch
            {
                "prospecting" or "lead" => 20,
                "qualification" or "contacted" => 35,
                "needs analysis" or "proposal" => 55,
                "value proposition" => 65,
                "id. decision makers" or "negotiation" => 80,
                "perception analysis" or "contract sent" => 85,
                "closed won" => 100,
                "closed lost" => 0,
                _ => 50
            };

            // Touchpoint boost (max +15%)
            int activityBonus = Math.Min(activityCount * 5, 15);
            baseProbability += activityBonus;

            // Stagnation decay if last modified > 14 days ago
            var inactiveDays = (DateTime.UtcNow - (opp.LastModifiedAt ?? opp.CreatedAt)).Days;
            if (inactiveDays > 21)
            {
                baseProbability -= 25;
            }
            else if (inactiveDays > 14)
            {
                baseProbability -= 15;
            }

            return Math.Clamp(baseProbability, 5, 98);
        }

        public async Task<AIDashboardDto> GetDashboardDataAsync()
        {
            var openOpps = await _context.Opportunities
                .Include(o => o.Contact)
                .Include(o => o.Company)
                .Where(o => o.Stage != "Closed Won" && o.Stage != "Closed Lost")
                .ToListAsync();

            var activities = await _context.Activities.ToListAsync();

            var scoredDeals = new List<AIDealRiskDto>();
            var recommendations = new List<AIDealRecommendationDto>();

            decimal nominalTotal = 0;
            decimal riskAdjustedTotal = 0;
            int highProbCount = 0;
            int atRiskCount = 0;

            foreach (var opp in openOpps)
            {
                var oppActivities = activities.Count(a => a.OpportunityId == opp.Id || (opp.ContactId.HasValue && a.ContactId == opp.ContactId.Value));
                int winProb = CalculateWinProbability(opp, oppActivities);
                decimal riskVal = opp.Amount * (winProb / 100m);

                nominalTotal += opp.Amount;
                riskAdjustedTotal += riskVal;

                var inactiveDays = (DateTime.UtcNow - (opp.LastModifiedAt ?? opp.CreatedAt)).Days;
                string riskLevel = winProb >= 75 ? "Low" : (winProb >= 45 ? "Medium" : "High");

                if (winProb >= 75) highProbCount++;
                if (winProb < 45) atRiskCount++;

                var custName = opp.Contact != null 
                    ? $"{opp.Contact.FirstName} {opp.Contact.LastName}" 
                    : (opp.Company?.Name ?? "Prospect Account");

                scoredDeals.Add(new AIDealRiskDto
                {
                    Id = opp.Id,
                    Title = opp.Name,
                    CustomerName = custName,
                    Value = opp.Amount,
                    Currency = opp.Currency ?? "₹",
                    Stage = opp.Stage,
                    WinProbability = winProb,
                    RiskAdjustedValue = Math.Round(riskVal, 2),
                    RiskLevel = riskLevel,
                    ExpectedCloseDate = opp.ExpectedCloseDate,
                    StagnantDays = inactiveDays
                });

                // Generate smart recommendations
                if (inactiveDays >= 7 || winProb < 50)
                {
                    string recText = inactiveDays >= 14 
                        ? $"Deal has been stagnant in '{opp.Stage}' for {inactiveDays} days. Schedule a follow-up call immediately."
                        : $"Win probability is {winProb}%. Offer a limited-time 10% discount or send product demo to accelerate decision.";

                    string actionType = inactiveDays >= 14 ? "Call" : (opp.Stage == "Proposal" ? "Discount" : "Email");
                    string priority = inactiveDays >= 14 || opp.Amount > 100000 ? "High" : "Medium";

                    recommendations.Add(new AIDealRecommendationDto
                    {
                        OpportunityId = opp.Id,
                        Title = opp.Name,
                        CustomerName = custName,
                        Amount = opp.Amount,
                        Currency = opp.Currency ?? "₹",
                        Stage = opp.Stage,
                        WinProbability = winProb,
                        Priority = priority,
                        RecommendationText = recText,
                        ActionType = actionType,
                        InactiveDays = inactiveDays
                    });
                }
            }

            var churnRisks = await GetChurnRiskAccountsAsync();

            return new AIDashboardDto
            {
                NominalPipelineTotal = Math.Round(nominalTotal, 2),
                RiskAdjustedPipelineTotal = Math.Round(riskAdjustedTotal, 2),
                TotalOpenDeals = openOpps.Count,
                HighProbabilityDealsCount = highProbCount,
                AtRiskDealsCount = atRiskCount,
                FlaggedChurnRiskAccountsCount = churnRisks.Count(c => c.RiskLevel != "Low Risk"),
                Recommendations = recommendations.OrderByDescending(r => r.Priority == "High").ThenBy(r => r.WinProbability).Take(6).ToList(),
                ScoredDeals = scoredDeals.OrderByDescending(d => d.Value).ToList(),
                ChurnRisks = churnRisks
            };
        }

        public async Task<List<AIDealRecommendationDto>> GetDealRecommendationsAsync()
        {
            var dash = await GetDashboardDataAsync();
            return dash.Recommendations;
        }

        public async Task<List<AIChurnRiskDto>> GetChurnRiskAccountsAsync()
        {
            var contacts = await _context.Contacts
                .Include(c => c.Company)
                .Take(50)
                .ToListAsync();

            var tickets = await _context.Tickets.ToListAsync();

            var list = new List<AIChurnRiskDto>();

            foreach (var contact in contacts)
            {
                var contactTickets = tickets.Where(t => t.ContactId == contact.Id && t.Status != "Closed" && t.Status != "Resolved").ToList();
                if (contactTickets.Count == 0 && (contact.Status?.ToLower() != "customer")) continue;

                int urgentTickets = contactTickets.Count(t => t.Priority == "High" || t.Priority == "Urgent");
                double sentiment = 0.5 - (urgentTickets * 0.4) - (contactTickets.Count * 0.1);
                sentiment = Math.Clamp(sentiment, -1.0, 1.0);

                string riskLevel = sentiment <= -0.3 ? "Critical Risk" : (sentiment <= 0.2 ? "Moderate Risk" : "Low Risk");

                if (contactTickets.Count > 0 || riskLevel != "Low Risk")
                {
                    string concern = urgentTickets > 0 ? $"{urgentTickets} unresolved urgent support ticket(s)" : "Decreased activity & touchpoint gaps";
                    string action = sentiment <= -0.3 ? "Assign Account Manager to schedule emergency retention call" : "Send Customer Satisfaction survey & product guide";

                    list.Add(new AIChurnRiskDto
                    {
                        ContactId = contact.Id,
                        ContactName = $"{contact.FirstName} {contact.LastName}",
                        CompanyName = contact.Company?.Name ?? "Individual Account",
                        Email = contact.Email ?? "",
                        SentimentScore = Math.Round(sentiment, 2),
                        RiskLevel = riskLevel,
                        OpenTicketsCount = contactTickets.Count,
                        PrimaryConcern = concern,
                        SuggestedAction = action
                    });
                }
            }

            return list.OrderBy(c => c.SentimentScore).Take(5).ToList();
        }
    }
}

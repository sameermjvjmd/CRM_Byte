using System;

namespace CRM.Api.Models
{
    public class Notification
    {
        public int Id { get; set; }
        public string Type { get; set; } = string.Empty;       // lead_created, quote_signed, invoice_paid, ticket_assigned, opportunity_won
        public string Title { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string? EntityType { get; set; }                // "Contact", "Quote", "Invoice", "Ticket", "Opportunity"
        public int? EntityId { get; set; }
        public string? ActionUrl { get; set; }                 // e.g. /quotes/42
        public bool IsRead { get; set; } = false;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}

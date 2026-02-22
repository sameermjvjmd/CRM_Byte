using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using CRM.Api.Models.Auth;

namespace CRM.Api.Models
{
    public class Ticket
    {
        public int Id { get; set; }

        [Required]
        public string Subject { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        [Required]
        public string Status { get; set; } = "Open"; // Open, Pending, Resolved, Closed

        [Required]
        public string Priority { get; set; } = "Medium"; // Low, Medium, High, Urgent

        public int? ContactId { get; set; }
        [ForeignKey("ContactId")]
        public Contact? Contact { get; set; }

        public int? AssignedToUserId { get; set; }
        [ForeignKey("AssignedToUserId")]
        public User? AssignedToUser { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
        public DateTime? ResolvedAt { get; set; }
        public DateTime? ClosedAt { get; set; }

        public ICollection<TicketComment> Comments { get; set; } = new List<TicketComment>();
    }
}

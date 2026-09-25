namespace CRM.Api.DTOs.Reporting
{
    public class ContactExportDto
    {
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? JobTitle { get; set; }
        public string? Company { get; set; }
        public string? Status { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class CompanyExportDto
    {
        public string Name { get; set; }
        public string? Industry { get; set; }
        public string? Website { get; set; }
        public string? Phone { get; set; }
        public string? City { get; set; }
        public string? State { get; set; }
        public int ContactCount { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class OpportunityExportDto
    {
        public string Name { get; set; }
        public decimal Amount { get; set; }
        public string Stage { get; set; }
        public double Probability { get; set; }
        public DateTime? ExpectedClose { get; set; }
        public string? Contact { get; set; }
        public string? Company { get; set; }
        public string? Source { get; set; }
        public string? Type { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class ActivityExportDto
    {
        public string Subject { get; set; }
        public string Type { get; set; }
        public string? Category { get; set; }
        public DateTime StartTime { get; set; }
        public bool IsCompleted { get; set; }
        public string? Contact { get; set; }
        public string? Notes { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}

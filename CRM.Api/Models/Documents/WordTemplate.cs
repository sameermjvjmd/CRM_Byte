namespace CRM.Api.Models.Documents
{
    public class WordTemplate
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public byte[]? TemplateFile { get; set; }
        public string? FilePath { get; set; } // Alternative to storing in DB
        public string MergeFields { get; set; } = "[]"; // JSON array of field names
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public int CreatedBy { get; set; }
    }
}

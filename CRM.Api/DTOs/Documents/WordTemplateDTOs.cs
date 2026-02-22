namespace CRM.Api.DTOs.Documents
{
    public class WordTemplateDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string[] MergeFields { get; set; } = Array.Empty<string>();
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
        public int CreatedBy { get; set; }
        public bool HasFile { get; set; }
    }

    public class CreateWordTemplateDto
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string[] MergeFields { get; set; } = Array.Empty<string>();
    }

    public class UpdateWordTemplateDto
    {
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string[] MergeFields { get; set; } = Array.Empty<string>();
        public bool IsActive { get; set; }
    }
}

using CRM.Api.Data;
using CRM.Api.Models;
using CRM.Api.Models.Documents;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;

namespace CRM.Api.Services.Documents
{
    public interface IWordTemplateService
    {
        Task<byte[]> GenerateFromTemplateAsync(int templateId, int contactId);
        Task<List<string>> GetMergeFieldsAsync(int templateId);
        Task<WordTemplate> UploadTemplateAsync(string name, string description, byte[] fileData, int userId);
    }

    public class WordTemplateService : IWordTemplateService
    {
        private readonly ApplicationDbContext _context;
        private readonly ILogger<WordTemplateService> _logger;

        public WordTemplateService(ApplicationDbContext context, ILogger<WordTemplateService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<byte[]> GenerateFromTemplateAsync(int templateId, int contactId)
        {
            var template = await _context.WordTemplates.FindAsync(templateId);
            if (template == null || template.TemplateFile == null)
            {
                throw new ArgumentException("Template not found");
            }

            var contact = await _context.Contacts
                .Include(c => c.Company)
                .FirstOrDefaultAsync(c => c.Id == contactId);

            if (contact == null)
            {
                throw new ArgumentException("Contact not found");
            }

            // Create a copy of the template in memory
            using var memoryStream = new MemoryStream();
            memoryStream.Write(template.TemplateFile, 0, template.TemplateFile.Length);
            memoryStream.Position = 0;

            // Open and process the document
            using (var wordDoc = WordprocessingDocument.Open(memoryStream, true))
            {
                var body = wordDoc.MainDocumentPart?.Document.Body;
                if (body != null)
                {
                    // Replace merge fields
                    var mergeData = GetMergeData(contact);
                    foreach (var text in body.Descendants<Text>())
                    {
                        foreach (var field in mergeData)
                        {
                            if (text.Text.Contains($"{{{{{field.Key}}}}}"))
                            {
                                text.Text = text.Text.Replace($"{{{{{field.Key}}}}}", field.Value ?? "");
                            }
                        }
                    }

                    wordDoc.MainDocumentPart?.Document.Save();
                }
            }

            return memoryStream.ToArray();
        }

        public async Task<List<string>> GetMergeFieldsAsync(int templateId)
        {
            var template = await _context.WordTemplates.FindAsync(templateId);
            if (template == null)
            {
                throw new ArgumentException("Template not found");
            }

            if (!string.IsNullOrEmpty(template.MergeFields))
            {
                return JsonSerializer.Deserialize<List<string>>(template.MergeFields) ?? new List<string>();
            }

            return new List<string>();
        }

        public async Task<WordTemplate> UploadTemplateAsync(string name, string description, byte[] fileData, int userId)
        {
            // Extract merge fields from the document
            var mergeFields = ExtractMergeFields(fileData);

            var template = new WordTemplate
            {
                Name = name,
                Description = description,
                TemplateFile = fileData,
                MergeFields = JsonSerializer.Serialize(mergeFields),
                CreatedAt = DateTime.UtcNow,
                CreatedBy = userId,
                IsActive = true
            };

            _context.WordTemplates.Add(template);
            await _context.SaveChangesAsync();

            return template;
        }

        private Dictionary<string, string> GetMergeData(Contact contact)
        {
            return new Dictionary<string, string>
            {
                { "FirstName", contact.FirstName },
                { "LastName", contact.LastName },
                { "FullName", $"{contact.FirstName} {contact.LastName}" },
                { "Email", contact.Email },
                { "Phone", contact.Phone ?? "" },
                { "JobTitle", contact.JobTitle ?? "" },
                { "Company", contact.Company?.Name ?? "" },
                { "CompanyWebsite", contact.Company?.Website ?? "" },
                { "CompanyIndustry", contact.Company?.Industry ?? "" },
                { "CurrentDate", DateTime.Now.ToString("MMMM dd, yyyy") },
                { "CurrentYear", DateTime.Now.Year.ToString() }
            };
        }

        private List<string> ExtractMergeFields(byte[] fileData)
        {
            var fields = new HashSet<string>();

            using var memoryStream = new MemoryStream(fileData);
            using var wordDoc = WordprocessingDocument.Open(memoryStream, false);
            
            var body = wordDoc.MainDocumentPart?.Document.Body;
            if (body != null)
            {
                foreach (var text in body.Descendants<Text>())
                {
                    // Find patterns like {{FieldName}}
                    var matches = System.Text.RegularExpressions.Regex.Matches(text.Text, @"\{\{(\w+)\}\}");
                    foreach (System.Text.RegularExpressions.Match match in matches)
                    {
                        fields.Add(match.Groups[1].Value);
                    }
                }
            }

            return fields.ToList();
        }
    }
}

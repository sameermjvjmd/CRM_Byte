using CRM.Api.Data;
using CRM.Api.Models.Email;
using CRM.Api.Services.Documents;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Services.Email
{
    public interface IEmailCompositionService
    {
        Task<SentEmail> ComposeEmailAsync(ComposeEmailRequest request, int userId);
        Task<SentEmail> AttachWordTemplateAsync(int emailId, int wordTemplateId, int contactId);
        Task SendViaO365Async(int emailId, int userId);
    }

    public class EmailCompositionService : IEmailCompositionService
    {
        private readonly ApplicationDbContext _context;
        private readonly IWordTemplateService _wordTemplateService;
        private readonly IEmailService _emailService;
        private readonly ILogger<EmailCompositionService> _logger;

        public EmailCompositionService(
            ApplicationDbContext context,
            IWordTemplateService wordTemplateService,
            IEmailService emailService,
            ILogger<EmailCompositionService> logger)
        {
            _context = context;
            _wordTemplateService = wordTemplateService;
            _emailService = emailService;
            _logger = logger;
        }

        public async Task<SentEmail> ComposeEmailAsync(ComposeEmailRequest request, int userId)
        {
            // Apply email template if specified
            string body = request.Body;
            string subject = request.Subject;

            if (request.EmailTemplateId.HasValue)
            {
                var template = await _context.EmailTemplates.FindAsync(request.EmailTemplateId.Value);
                if (template != null)
                {
                    body = template.Body;
                    subject = template.Subject;

                    // Replace merge fields if contact is specified
                    if (request.ContactId.HasValue)
                    {
                        var contact = await _context.Contacts
                            .Include(c => c.Company)
                            .FirstOrDefaultAsync(c => c.Id == request.ContactId.Value);

                        if (contact != null)
                        {
                            body = ReplaceMergeFields(body, contact);
                            subject = ReplaceMergeFields(subject, contact);
                        }
                    }
                }
            }

            var sentEmail = new SentEmail
            {
                To = request.To,
                Cc = request.Cc,
                Bcc = request.Bcc,
                Subject = subject,
                Body = body,
                SentAt = DateTime.UtcNow,
                SentByUserId = userId,
                ContactId = request.ContactId,
                TemplateId = request.EmailTemplateId,
                Status = "Draft"
            };

            _context.SentEmails.Add(sentEmail);
            await _context.SaveChangesAsync();

            return sentEmail;
        }

        public async Task<SentEmail> AttachWordTemplateAsync(int emailId, int wordTemplateId, int contactId)
        {
            var email = await _context.SentEmails.FindAsync(emailId);
            if (email == null)
            {
                throw new ArgumentException("Email not found");
            }

            // Generate Word document from template
            var documentBytes = await _wordTemplateService.GenerateFromTemplateAsync(wordTemplateId, contactId);
            
            var template = await _context.WordTemplates.FindAsync(wordTemplateId);
            var fileName = $"{template?.Name ?? "Document"}_{DateTime.Now:yyyyMMdd}.docx";

            // Save to temp location
            var tempPath = Path.Combine(Path.GetTempPath(), fileName);
            await File.WriteAllBytesAsync(tempPath, documentBytes);

            // Create attachment
            var attachment = new EmailAttachment
            {
                SentEmailId = emailId,
                FileName = fileName,
                StoragePath = tempPath,
                ContentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
                FileSize = documentBytes.Length,
                StorageType = "Local"
            };

            _context.EmailAttachments.Add(attachment);
            await _context.SaveChangesAsync();

            return email;
        }

        public async Task SendViaO365Async(int emailId, int userId)
        {
            var email = await _context.SentEmails
                .Include(e => e.Attachments)
                .FirstOrDefaultAsync(e => e.Id == emailId);

            if (email == null)
            {
                throw new ArgumentException("Email not found");
            }

            // Prepare attachments as Dictionary
            Dictionary<string, byte[]>? attachmentsDict = null;
            if (email.Attachments != null && email.Attachments.Any())
            {
                attachmentsDict = new Dictionary<string, byte[]>();
                foreach (var att in email.Attachments)
                {
                    if (!string.IsNullOrEmpty(att.StoragePath) && File.Exists(att.StoragePath))
                    {
                        var content = await File.ReadAllBytesAsync(att.StoragePath);
                        attachmentsDict[att.FileName] = content;
                    }
                }
            }

            // Send via O365
            await _emailService.SendEmailAsync(
                email.To,
                email.Subject,
                email.Body,
                true, // isHtml
                email.Cc,
                email.Bcc,
                attachmentsDict
            );

            // Update status
            email.Status = "Sent";
            email.SentAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
        }

        private string ReplaceMergeFields(string text, Models.Contact contact)
        {
            return text
                .Replace("{{FirstName}}", contact.FirstName)
                .Replace("{{LastName}}", contact.LastName)
                .Replace("{{FullName}}", $"{contact.FirstName} {contact.LastName}")
                .Replace("{{Email}}", contact.Email)
                .Replace("{{Phone}}", contact.Phone ?? "")
                .Replace("{{JobTitle}}", contact.JobTitle ?? "")
                .Replace("{{Company}}", contact.Company?.Name ?? "")
                .Replace("{{CompanyWebsite}}", contact.Company?.Website ?? "")
                .Replace("{{CurrentDate}}", DateTime.Now.ToString("MMMM dd, yyyy"));
        }
    }

    public class ComposeEmailRequest
    {
        public int? ContactId { get; set; }
        public string To { get; set; } = string.Empty;
        public string? Cc { get; set; }
        public string? Bcc { get; set; }
        public string Subject { get; set; } = string.Empty;
        public string Body { get; set; } = string.Empty;
        public int? EmailTemplateId { get; set; }
        public int? WordTemplateId { get; set; }
    }
}

using CRM.Api.Data;
using CRM.Api.DTOs.Documents;
using CRM.Api.Models.Documents;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Text.Json;

namespace CRM.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class WordTemplatesController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public WordTemplatesController(ApplicationDbContext _context)
        {
            this._context = _context;
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<WordTemplateDto>>> GetTemplates()
        {
            var templates = await _context.WordTemplates
                .OrderByDescending(t => t.CreatedAt)
                .Select(t => new WordTemplateDto
                {
                    Id = t.Id,
                    Name = t.Name,
                    Description = t.Description,
                    MergeFields = JsonSerializer.Deserialize<string[]>(t.MergeFields) ?? Array.Empty<string>(),
                    IsActive = t.IsActive,
                    CreatedBy = t.CreatedBy,
                    CreatedAt = t.CreatedAt,
                    UpdatedAt = t.UpdatedAt,
                    HasFile = t.TemplateFile != null || !string.IsNullOrEmpty(t.FilePath)
                })
                .ToListAsync();

            return Ok(templates);
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<WordTemplateDto>> GetTemplate(int id)
        {
            var template = await _context.WordTemplates.FindAsync(id);

            if (template == null)
            {
                return NotFound();
            }

            return new WordTemplateDto
            {
                Id = template.Id,
                Name = template.Name,
                Description = template.Description,
                MergeFields = JsonSerializer.Deserialize<string[]>(template.MergeFields) ?? Array.Empty<string>(),
                IsActive = template.IsActive,
                CreatedBy = template.CreatedBy,
                CreatedAt = template.CreatedAt,
                UpdatedAt = template.UpdatedAt,
                HasFile = template.TemplateFile != null || !string.IsNullOrEmpty(template.FilePath)
            };
        }

        [HttpPost]
        public async Task<ActionResult<WordTemplateDto>> CreateTemplate([FromBody] CreateWordTemplateDto createDto)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId))
            {
                return Unauthorized();
            }

            var template = new WordTemplate
            {
                Name = createDto.Name,
                Description = createDto.Description,
                MergeFields = JsonSerializer.Serialize(createDto.MergeFields),
                IsActive = true,
                CreatedBy = userId,
                CreatedAt = DateTime.UtcNow
            };

            _context.WordTemplates.Add(template);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetTemplate), new { id = template.Id }, new WordTemplateDto
            {
                Id = template.Id,
                Name = template.Name,
                Description = template.Description,
                MergeFields = createDto.MergeFields,
                IsActive = template.IsActive,
                CreatedBy = template.CreatedBy,
                CreatedAt = template.CreatedAt,
                HasFile = false
            });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateTemplate(int id, UpdateWordTemplateDto updateDto)
        {
            var template = await _context.WordTemplates.FindAsync(id);
            if (template == null)
            {
                return NotFound();
            }

            template.Name = updateDto.Name;
            template.Description = updateDto.Description;
            template.MergeFields = JsonSerializer.Serialize(updateDto.MergeFields);
            template.IsActive = updateDto.IsActive;
            template.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteTemplate(int id)
        {
            var template = await _context.WordTemplates.FindAsync(id);
            if (template == null)
            {
                return NotFound();
            }

            _context.WordTemplates.Remove(template);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpPost("{id}/upload")]
        public async Task<IActionResult> UploadTemplateFile(int id, IFormFile file)
        {
            var template = await _context.WordTemplates.FindAsync(id);
            if (template == null)
            {
                return NotFound();
            }

            if (file == null || file.Length == 0)
            {
                return BadRequest("No file provided");
            }

            if (!file.FileName.EndsWith(".docx", StringComparison.OrdinalIgnoreCase))
            {
                return BadRequest("Only .docx files are supported");
            }

            using (var memoryStream = new MemoryStream())
            {
                await file.CopyToAsync(memoryStream);
                template.TemplateFile = memoryStream.ToArray();
            }

            template.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { message = "Template file uploaded successfully" });
        }

        [HttpGet("{id}/download")]
        public async Task<IActionResult> DownloadTemplateFile(int id)
        {
            var template = await _context.WordTemplates.FindAsync(id);
            if (template == null)
            {
                return NotFound();
            }

            if (template.TemplateFile == null || template.TemplateFile.Length == 0)
            {
                return NotFound("No template file found");
            }

            return File(template.TemplateFile, "application/vnd.openxmlformats-officedocument.wordprocessingml.document", $"{template.Name}.docx");
        }
    }
}

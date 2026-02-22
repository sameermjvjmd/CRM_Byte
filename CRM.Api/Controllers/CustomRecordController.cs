using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CRM.Api.Data;
using CRM.Api.Models;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace CRM.Api.Controllers
{
    [Authorize]
    [Route("api/custom-entities/{entityId}/records")]
    [ApiController]
    public class CustomRecordController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CustomRecordController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/custom-entities/5/records
        [HttpGet]
        public async Task<ActionResult<IEnumerable<CustomTableRecord>>> GetRecords(int entityId)
        {
            return await _context.CustomTableRecords
                .Where(r => r.CustomEntityId == entityId)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();
        }

        // GET: api/custom-entities/5/records/10
        [HttpGet("{id}")]
        public async Task<ActionResult<CustomTableRecord>> GetRecord(int entityId, int id)
        {
            var record = await _context.CustomTableRecords.FindAsync(id);

            if (record == null || record.CustomEntityId != entityId)
            {
                return NotFound();
            }

            return record;
        }

        // POST: api/custom-entities/5/records
        [HttpPost]
        public async Task<ActionResult<CustomTableRecord>> CreateRecord(int entityId, CreateCustomRecordDto dto)
        {
            if (entityId != dto.CustomEntityId)
            {
                // Ensure the record is linked to the correct entity from the URL
                dto.CustomEntityId = entityId;
            }

            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "1");
            
            var record = new CustomTableRecord
            {
                CustomEntityId = entityId,
                DataJson = dto.DataJson,
                CreatedBy = userId,
                CreatedAt = DateTime.UtcNow
            };

            _context.CustomTableRecords.Add(record);
            await _context.SaveChangesAsync();

            return CreatedAtAction(nameof(GetRecord), new { entityId = entityId, id = record.Id }, record);
        }

        // PUT: api/custom-entities/5/records/10
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateRecord(int entityId, int id, CustomTableRecord record)
        {
            if (id != record.Id || entityId != record.CustomEntityId)
            {
                return BadRequest();
            }

            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "1");
            
            var existingRecord = await _context.CustomTableRecords.AsNoTracking().FirstOrDefaultAsync(r => r.Id == id);
            if (existingRecord == null) return NotFound();

            record.UpdatedAt = DateTime.UtcNow;
            record.UpdatedBy = userId;
            record.CreatedAt = existingRecord.CreatedAt; // Preserve original creation time
            record.CreatedBy = existingRecord.CreatedBy;

            _context.Entry(record).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!RecordExists(id))
                {
                    return NotFound();
                }
                else
                {
                    throw;
                }
            }

            return NoContent();
        }

        // DELETE: api/custom-entities/5/records/10
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteRecord(int entityId, int id)
        {
            var record = await _context.CustomTableRecords.FindAsync(id);
            if (record == null || record.CustomEntityId != entityId)
            {
                return NotFound();
            }

            _context.CustomTableRecords.Remove(record);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        private bool RecordExists(int id)
        {
            return _context.CustomTableRecords.Any(e => e.Id == id);
        }
    }
}

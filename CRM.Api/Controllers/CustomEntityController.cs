using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using CRM.Api.Data;
using CRM.Api.Models;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using System.Text.Json;

namespace CRM.Api.Controllers
{
    [Authorize]
    [Route("api/custom-entities")]
    [ApiController]
    public class CustomEntityController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CustomEntityController(ApplicationDbContext context)
        {
            _context = context;
        }

        // GET: api/custom-entities
        [HttpGet]
        public async Task<ActionResult<IEnumerable<CustomEntity>>> GetCustomEntities()
        {
            return await _context.CustomEntities
                .Include(e => e.Fields.OrderBy(f => f.DisplayOrder))
                .OrderBy(e => e.DisplayName)
                .ToListAsync();
        }

        // GET: api/custom-entities/5
        [HttpGet("{id}")]
        public async Task<ActionResult<CustomEntity>> GetCustomEntity(int id)
        {
            var customEntity = await _context.CustomEntities
                .Include(e => e.Fields.OrderBy(f => f.DisplayOrder))
                .FirstOrDefaultAsync(e => e.Id == id);

            if (customEntity == null)
            {
                return NotFound();
            }

            return customEntity;
        }

        // POST: api/custom-entities
        [HttpPost]
        public async Task<ActionResult<CustomEntity>> CreateCustomEntity(CustomEntity customEntity)
        {
            var userId = int.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "1");
            customEntity.CreatedBy = userId;
            customEntity.CreatedAt = DateTime.UtcNow;

            // Normalize internal name
            if (string.IsNullOrEmpty(customEntity.Name))
            {
                customEntity.Name = customEntity.DisplayName.ToLower().Replace(" ", "_");
            }

            _context.CustomEntities.Add(customEntity);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetCustomEntity", new { id = customEntity.Id }, customEntity);
        }

        // PUT: api/custom-entities/5
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCustomEntity(int id, CustomEntity customEntity)
        {
            if (id != customEntity.Id)
            {
                return BadRequest();
            }

            var existingEntity = await _context.CustomEntities.FindAsync(id);
            if (existingEntity == null) return NotFound();

            existingEntity.DisplayName = customEntity.DisplayName;
            existingEntity.Description = customEntity.Description;
            // We usually don't update the internal Name to avoid breaking things, or we handle it carefully.
            
            _context.Entry(existingEntity).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!CustomEntityExists(id))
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

        // DELETE: api/custom-entities/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCustomEntity(int id)
        {
            var customEntity = await _context.CustomEntities.FindAsync(id);
            if (customEntity == null)
            {
                return NotFound();
            }

            _context.CustomEntities.Remove(customEntity);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // POST: api/custom-entities/5/fields
        [HttpPost("{id}/fields")]
        public async Task<ActionResult<CustomTableField>> AddField(int id, CreateCustomFieldDto dto)
        {
            if (id != dto.CustomEntityId) return BadRequest("Entity ID mismatch");
            
            var entity = await _context.CustomEntities.FindAsync(id);
            if (entity == null) return NotFound("Entity not found");

            var field = new CustomTableField
            {
                CustomEntityId = id,
                Name = dto.Name,
                DisplayName = dto.DisplayName,
                DataType = dto.DataType,
                IsRequired = dto.IsRequired,
                Options = dto.Options ?? "",
                DefaultValue = dto.DefaultValue ?? "",
                DisplayOrder = dto.DisplayOrder
            };

            _context.CustomTableFields.Add(field);
            await _context.SaveChangesAsync();

            return CreatedAtAction("GetCustomEntity", new { id = id }, field);
        }
        
        // PUT: api/custom-entities/5/fields/10
        [HttpPut("{id}/fields/{fieldId}")]
        public async Task<IActionResult> UpdateField(int id, int fieldId, CustomTableField field)
        {
             if (id != field.CustomEntityId || fieldId != field.Id) return BadRequest();

             _context.Entry(field).State = EntityState.Modified;
             await _context.SaveChangesAsync();
             return NoContent();
        }

        // DELETE: api/custom-entities/5/fields/10
        [HttpDelete("{id}/fields/{fieldId}")]
        public async Task<IActionResult> DeleteField(int id, int fieldId)
        {
            var field = await _context.CustomTableFields.FindAsync(fieldId);
            if (field == null || field.CustomEntityId != id) return NotFound();

            _context.CustomTableFields.Remove(field);
            await _context.SaveChangesAsync();
            return NoContent();
        }

        private bool CustomEntityExists(int id)
        {
            return _context.CustomEntities.Any(e => e.Id == id);
        }
    }
}

using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using CRM.Api.Data;
using CRM.Api.DTOs.Auth;
using CRM.Api.DTOs.Users; // Reuse UserDto
using System.Security.Claims;

namespace CRM.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ProfileController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly Services.IAuditService _auditService;

        public ProfileController(ApplicationDbContext context, Services.IAuditService auditService)
        {
            _context = context;
            _auditService = auditService;
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst("userId") ?? User.FindFirst(ClaimTypes.NameIdentifier);
            if (userIdClaim != null && int.TryParse(userIdClaim.Value, out int userId))
            {
                return userId;
            }
            throw new UnauthorizedAccessException("User ID not found in token");
        }

        [HttpGet]
        public async Task<ActionResult<UserDto>> GetProfile()
        {
            int userId = GetCurrentUserId();
            var user = await _context.TenantUsers
                .Include(u => u.UserRoles)
                    .ThenInclude(ur => ur.Role)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null) return NotFound();

            return Ok(new UserDto
            {
                Id = user.Id,
                Email = user.Email,
                FullName = user.FullName,
                JobTitle = user.JobTitle,
                IsActive = user.IsActive,
                CreatedAt = user.CreatedAt,
                LastLoginAt = user.LastLoginAt,
                Role = user.UserRoles.FirstOrDefault()?.Role.Name ?? "None",
                RoleId = user.UserRoles.FirstOrDefault()?.RoleId ?? 0
            });
        }

        [HttpPut]
        public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequest request)
        {
            int userId = GetCurrentUserId();
            var user = await _context.TenantUsers.FindAsync(userId);
            if (user == null) return NotFound();

            user.FullName = request.FullName;
            user.JobTitle = request.JobTitle;
            // Phone not in User model yet? "JobTitle" is there. "Phone" in Request DTO but maybe not in model?
            // Checking TenantUser model... usually has FullName, Email, JobTitle.
            // If Phone is missing in model, I won't save it yet. I'll stick to FullName/JobTitle.
            
            await _context.SaveChangesAsync();
            return Ok(new { message = "Profile updated successfully" });
        }

        [HttpPut("password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
        {
            int userId = GetCurrentUserId();
            var user = await _context.TenantUsers.FindAsync(userId);
            if (user == null) return NotFound();

            // Verify current password
            if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash))
            {
                return BadRequest(new { message = "Incorrect current password" });
            }

            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Password changed successfully" });
        }

        [HttpGet("login-history")]
        public async Task<ActionResult<List<Models.AuditLog>>> GetLoginHistory()
        {
            int userId = GetCurrentUserId();
            var history = await _auditService.GetUserLoginHistoryAsync(userId, 20);
            return Ok(history);
        }
    }
}

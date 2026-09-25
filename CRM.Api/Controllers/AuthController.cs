using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using CRM.Api.Services;
using CRM.Api.DTOs.Auth;
using CRM.Api.Models.Auth;
using CRM.Api.Data;
using CRM.Api.Services.Security;
using CRM.Api.Services.Email;
using System.Security.Claims;

namespace CRM.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly IAuditService _auditService;

        public AuthController(IAuthService authService, ApplicationDbContext context, IConfiguration configuration, IAuditService auditServiceLog)
        {
            _authService = authService;
            _context = context;
            _configuration = configuration;
            _auditService = auditServiceLog;
        }

        /// <summary>
        /// Login with email and password
        /// </summary>
        [HttpPost("login")]
        public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request)
        {
            var response = await _authService.LoginAsync(request);
            
            // Debug Log
            Console.WriteLine($"[Login Attempt] Email: {request.Email}, Success: {response.Success}, Message: {response.Message}");
            
            // If User has 2FA enabled, the service might return a special response or we handle it here
            // Note: The AuthService needs to support returning a "2FA Required" state. 
            // For now, we assume the AuthService handles the initial check and returns a partial success or specific status.
            
            if (!response.Success)
            {
                Console.WriteLine($"[Login Failed] Reason: {response.Message}");
                if (response.Message == "2FA Required") 
                {
                    // Return 200 OK but with 2FA flag so frontend knows to prompt
                    // In a real flow, we would return a temporary token here.
                    return Ok(response); 
                }
                return Unauthorized(response);
            }

            // Log login
            if (response.Success)
            {
                 var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
                 if (response.User != null)
                 {
                    await _auditService.LogActionAsync(response.User.Id, "Login", "User", response.User.Id.ToString(), null, ip);
                 }
            }

            return Ok(response);
        }

        [HttpPost("2fa/setup")]
        [Authorize]
        public async Task<ActionResult<TwoFactorSetupResponse>> SetupTwoFactor([FromServices] ITwoFactorService tfaService)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdStr)) return Unauthorized();
            
            var userEmail = User.FindFirst(ClaimTypes.Email)?.Value ?? "user@example.com";
            var (secret, qrCodeUri) = tfaService.GenerateSetupInfo(userEmail);

            return Ok(new TwoFactorSetupResponse 
            { 
                Success = true, 
                Secret = secret, 
                QrCodeUri = qrCodeUri 
            });
        }

        [HttpPost("2fa/enable")]
        [Authorize]
        public async Task<ActionResult<TwoFactorEnableResponse>> EnableTwoFactor([FromBody] TwoFactorEnableRequest request, [FromServices] ITwoFactorService tfaService, [FromServices] ApplicationDbContext dbContext)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

            // Validate code
            if (!tfaService.ValidateToken(request.Secret, request.Code))
            {
                return BadRequest(new { message = "Invalid verification code" });
            }

            // Save to DB
            var user = await dbContext.TenantUsers.FindAsync(userId);
            if (user != null)
            {
                var recoveryCodes = tfaService.GenerateRecoveryCodes();
                
                user.TwoFactorEnabled = true;
                user.TwoFactorSecret = request.Secret;
                user.TwoFactorRecoveryCodes = string.Join(";", recoveryCodes); // Simple storage
                
                await dbContext.SaveChangesAsync();

                return Ok(new TwoFactorEnableResponse
                {
                    Success = true,
                    Message = "Two-factor authentication enabled successfully",
                    RecoveryCodes = recoveryCodes
                });
            }

            return NotFound();
        }

        [HttpPost("2fa/disable")]
        [Authorize]
        public async Task<IActionResult> DisableTwoFactor([FromServices] IAuthService authService)
        {
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (string.IsNullOrEmpty(userIdStr) || !int.TryParse(userIdStr, out int userId)) 
                return Unauthorized();

            var success = await authService.DisableTwoFactorAsync(userId);
            if (!success) return BadRequest(new { message = "Failed to disable 2FA or user not found" });

            return Ok(new { message = "Two-factor authentication disabled successfully" });
        }

        [HttpPost("2fa/validate")]
        public async Task<ActionResult<LoginResponse>> ValidateTwoFactor([FromBody] TwoFactorValidateRequest request, [FromServices] ITwoFactorService tfaService, [FromServices] ApplicationDbContext dbContext, [FromServices] IJwtService jwtService)
        {
            // Verify temp token (Pre-Auth token)
            var principal = jwtService.ValidateToken(request.TempToken);
            if (principal == null || principal.FindFirst("2fa_pending") == null)
            {
                return Unauthorized(new { message = "Invalid or expired session. Please login again." });
            }

            var tokenUserId = principal.FindFirst("userId")?.Value;
            var tokenEmail = principal.FindFirst(ClaimTypes.Email)?.Value;

            if (tokenEmail != request.Email)
            {
                return Unauthorized(new { message = "Invalid request context" });
            }
            
            // Find user
            var user = await dbContext.TenantUsers.FirstOrDefaultAsync(u => u.Email == request.Email);
            if (user == null || !user.TwoFactorEnabled || user.Id.ToString() != tokenUserId) 
                return Unauthorized(new { message = "Invalid request" });

            bool isValid = tfaService.ValidateToken(user.TwoFactorSecret!, request.Code);
            bool isRecoveryCode = false;

            if (!isValid && !string.IsNullOrEmpty(user.TwoFactorRecoveryCodes))
            {
                var recoveryCodes = user.TwoFactorRecoveryCodes.Split(';').ToList();
                if (recoveryCodes.Contains(request.Code.ToUpper()))
                {
                    isValid = true;
                    isRecoveryCode = true;
                    recoveryCodes.Remove(request.Code.ToUpper());
                    user.TwoFactorRecoveryCodes = string.Join(";", recoveryCodes);
                }
            }

            if (!isValid)
            {
                return Unauthorized(new { message = "Invalid 2FA code" });
            }

            // Generate full token
            var roles = await _authService.GetUserRolesAsync(user.Id);
            var permissions = await _authService.GetUserPermissionsAsync(user.Id);

            var token = jwtService.GenerateAccessToken(user, roles, permissions);
            var refreshToken = jwtService.GenerateRefreshToken();
            
            // Save refresh token
            var refreshTokenDays = int.Parse(_configuration["JwtSettings:RefreshTokenExpirationDays"] ?? "7");
            var refreshTokenEntity = new RefreshToken
            {
                UserId = user.Id,
                Token = refreshToken,
                ExpiresAt = DateTime.UtcNow.AddDays(refreshTokenDays),
                CreatedAt = DateTime.UtcNow
            };
            dbContext.RefreshTokens.Add(refreshTokenEntity);
            
            await dbContext.SaveChangesAsync();

            return Ok(new LoginResponse 
            { 
                Success = true, 
                AccessToken = token, 
                RefreshToken = refreshToken,
                User = new UserInfo
                {
                    Id = user.Id,
                    Email = user.Email,
                    FullName = user.FullName,
                    Roles = roles,
                    Permissions = permissions
                }
            });
        }

        /// <summary>
        /// Register a new user account
        /// </summary>
        [HttpPost("register")]
        public async Task<ActionResult<RegisterResponse>> Register([FromBody] RegisterRequest request)
        {
            var response = await _authService.RegisterAsync(request);

            if (!response.Success)
            {
                return BadRequest(response);
            }

            return Ok(response);
        }

        /// <summary>
        /// Refresh access token using refresh token
        /// </summary>
        [HttpPost("refresh")]
        public async Task<ActionResult<LoginResponse>> RefreshToken([FromBody] RefreshTokenRequest request)
        {
            var response = await _authService.RefreshTokenAsync(request.RefreshToken);

            if (!response.Success)
            {
                return Unauthorized(response);
            }

            return Ok(response);
        }

        /// <summary>
        /// Logout and revoke refresh token
        /// </summary>
        [HttpPost("logout")]
        [Authorize]
        public async Task<IActionResult> Logout([FromBody] RefreshTokenRequest request)
        {
            var revoked = await _authService.RevokeTokenAsync(request.RefreshToken);
            
            if (!revoked)
            {
                return BadRequest(new { message = "Invalid token" });
            }

            // Log logout if possible
            var userIdStr = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (int.TryParse(userIdStr, out int userId))
            {
                 var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
                 await _auditService.LogActionAsync(userId, "Logout", "User", userIdStr, null, ip);
            }

            return Ok(new { message = "Logged out successfully" });
        }

        /// <summary>
        /// Get current user info
        /// </summary>
        [HttpGet("me")]
        [Authorize]
        public async Task<ActionResult<UserInfo>> GetCurrentUser()
        {
            var userIdClaim = User.FindFirst("userId") ?? User.FindFirst(ClaimTypes.NameIdentifier);
            
            if (userIdClaim == null || !int.TryParse(userIdClaim.Value, out int userId))
            {
                return Unauthorized(new { message = "Invalid token" });
            }

            var user = await _context.TenantUsers.FindAsync(userId);
            if (user == null) return NotFound();

            var roles = await _authService.GetUserRolesAsync(userId);
            var permissions = await _authService.GetUserPermissionsAsync(userId);

            return Ok(new UserInfo
            {
                Id = userId,
                Email = user.Email,
                FullName = user.FullName,
                AvatarUrl = user.AvatarUrl,
                Roles = roles,
                Permissions = permissions,
                TwoFactorEnabled = user.TwoFactorEnabled
            });
        }

        /// <summary>
        /// Administrative: Disable 2FA for a specific user
        /// </summary>
        [HttpPost("admin/2fa/disable/{userId}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> AdminDisableTwoFactor(int userId)
        {
            var result = await _authService.DisableTwoFactorAsync(userId);
            if (!result) return NotFound(new { message = "User not found" });
            
            return Ok(new { message = "Two-factor authentication disabled by administrator" });
        }

        /// <summary>
        /// Check if a specific permission is granted
        /// </summary>
        [HttpGet("check-permission/{permission}")]
        [Authorize]
        public IActionResult CheckPermission(string permission)
        {
            var hasPermission = User.Claims
                .Any(c => c.Type == "permission" && c.Value == permission);

            return Ok(new { permission, hasAccess = hasPermission });
        }

        /// <summary>
        /// Validate current token
        /// </summary>
        [HttpGet("validate")]
        [Authorize]
        public IActionResult ValidateToken()
        {
            return Ok(new { valid = true, message = "Token is valid" });
        }

        /// <summary>
        /// Reset admin password (Development only - remove in production)
        /// </summary>
        [HttpPost("reset-admin-password")]
        public async Task<IActionResult> ResetAdminPassword([FromBody] ResetAdminRequest request)
        {
            var user = await _context.TenantUsers.FirstOrDefaultAsync(u => u.Email.ToLower() == request.Email.ToLower());
            
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
            await _context.SaveChangesAsync();

            return Ok(new { message = $"Password reset successfully for {request.Email}" });
        }

        /// <summary>
        /// Emergency 2FA Reset (Development only)
        /// </summary>
        [HttpPost("dev/reset-2fa")]
        public async Task<IActionResult> ResetTwoFactor([FromBody] ResetAdminRequest request)
        {
            var user = await _context.TenantUsers.FirstOrDefaultAsync(u => u.Email.ToLower() == request.Email.ToLower());
            
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            user.TwoFactorEnabled = false;
            user.TwoFactorSecret = null;
            user.TwoFactorRecoveryCodes = null;
            await _context.SaveChangesAsync();

            return Ok(new { message = $"2FA disabled successfully for {request.Email}" });
        }
    }

    /// <summary>
    /// Request model for resetting admin password
    /// </summary>
    public class ResetAdminRequest
    {
        public string Email { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
    }
}

-- ============================================
-- Quick Admin User Setup (No 2FA)
-- Run this on your production SQL Server
-- ============================================

USE CRM_ACT_DB;
GO

-- Delete existing admin if present (for clean setup)
DELETE FROM UserRoles WHERE UserId IN (SELECT Id FROM TenantUsers WHERE Email = 'admin@crm.com');
DELETE FROM TenantUsers WHERE Email = 'admin@crm.com';
GO

-- Create admin user
-- Email: admin@crm.com
-- Password: Admin@123
INSERT INTO TenantUsers (
    Email, 
    PasswordHash, 
    FullName, 
    FirstName,
    LastName,
    IsActive, 
    EmailVerified, 
    TwoFactorEnabled,
    CreatedAt
)
VALUES (
    'admin@crm.com',
    '$2a$11$rBNPU0G4vPCn7e2RP9vy0OoEFq9X6p5Yb5U3HYvWkPr4D7o6eYZOa', -- Admin@123
    'CRM Administrator',
    'CRM',
    'Administrator',
    1, -- IsActive
    1, -- EmailVerified
    0, -- TwoFactorEnabled = FALSE (no 2FA)
    GETUTCDATE()
);

DECLARE @UserId INT = SCOPE_IDENTITY();

-- Assign Admin role (RoleId = 1)
INSERT INTO UserRoles (UserId, RoleId, AssignedAt)
VALUES (@UserId, 1, GETUTCDATE());

-- Verify
SELECT 
    u.Id,
    u.Email,
    u.FullName,
    u.IsActive,
    u.TwoFactorEnabled,
    r.Name AS Role
FROM TenantUsers u
LEFT JOIN UserRoles ur ON u.Id = ur.UserId
LEFT JOIN Roles r ON ur.RoleId = r.Id
WHERE u.Email = 'admin@crm.com';

PRINT 'Admin user created successfully!';
PRINT 'Email: admin@crm.com';
PRINT 'Password: Admin@123';
PRINT 'No 2FA required';
GO

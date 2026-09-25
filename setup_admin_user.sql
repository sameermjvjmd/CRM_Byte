-- ============================================
-- CRM Database User Setup Script
-- Run this on your production SQL Server
-- ============================================

USE CRM_ACT_DB;
GO

-- 1. Check if admin user exists
PRINT '=== Checking for existing admin users ==='
SELECT Id, Email, FullName, IsActive, TwoFactorEnabled 
FROM TenantUsers 
WHERE Email LIKE '%admin%' OR Email LIKE '%demo%';
GO

-- 2. If no users found, create admin user
-- Password: Admin@123 (BCrypt hash)
PRINT '=== Creating admin user if not exists ==='

IF NOT EXISTS (SELECT 1 FROM TenantUsers WHERE Email = 'admin@demo.com')
BEGIN
    INSERT INTO TenantUsers (
        Email, 
        PasswordHash, 
        FullName, 
        FirstName,
        LastName,
        IsActive, 
        EmailVerified, 
        TwoFactorEnabled,
        TwoFactorSecret,
        CreatedAt
    )
    VALUES (
        'admin@demo.com',
        '$2a$11$rBNPU0G4vPCn7e2RP9vy0OoEFq9X6p5Yb5U3HYvWkPr4D7o6eYZOa', -- Admin@123
        'System Administrator',
        'System',
        'Administrator',
        1,
        1,
        1,
        'JBSWY3DPEHPK3PXP', -- Demo 2FA secret
        GETUTCDATE()
    );

    DECLARE @UserId INT = SCOPE_IDENTITY();
    PRINT 'Created admin user with ID: ' + CAST(@UserId AS VARCHAR(10));

    -- Assign Admin role (RoleId = 1)
    IF EXISTS (SELECT 1 FROM Roles WHERE Id = 1)
    BEGIN
        INSERT INTO UserRoles (UserId, RoleId, AssignedAt)
        VALUES (@UserId, 1, GETUTCDATE());
        PRINT 'Assigned Admin role to user';
    END
    ELSE
    BEGIN
        PRINT 'ERROR: Admin role (Id=1) not found in Roles table!';
    END
END
ELSE
BEGIN
    PRINT 'Admin user already exists';
END
GO

-- 3. Verify the setup
PRINT '=== Final verification ==='
SELECT 
    u.Id,
    u.Email,
    u.FullName,
    u.IsActive,
    u.TwoFactorEnabled,
    STRING_AGG(r.Name, ', ') AS Roles
FROM TenantUsers u
LEFT JOIN UserRoles ur ON u.Id = ur.UserId
LEFT JOIN Roles r ON ur.RoleId = r.Id
WHERE u.Email = 'admin@demo.com'
GROUP BY u.Id, u.Email, u.FullName, u.IsActive, u.TwoFactorEnabled;
GO

PRINT '=== Script completed ==='
PRINT 'You can now login with:'
PRINT 'Email: admin@demo.com'
PRINT 'Password: Admin@123'
PRINT '2FA Code: Use authenticator app with secret: JBSWY3DPEHPK3PXP'
GO

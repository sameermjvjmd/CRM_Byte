USE CRM_ACT_DB;
GO

PRINT 'Running fix for admin@demo.com...';

IF NOT EXISTS (SELECT 1 FROM TenantUsers WHERE Email = 'admin@demo.com')
BEGIN
    PRINT 'Creating user admin@demo.com';
    INSERT INTO TenantUsers (Email, PasswordHash, FullName, FirstName, LastName, IsActive, EmailVerified, TwoFactorEnabled, CreatedAt)
    VALUES ('admin@demo.com', '$2a$11$rBNPU0G4vPCn7e2RP9vy0OoEFq9X6p5Yb5U3HYvWkPr4D7o6eYZOa', 'System Administrator', 'System', 'Administrator', 1, 1, 0, GETUTCDATE());
    
    DECLARE @UserId INT = SCOPE_IDENTITY();
    INSERT INTO UserRoles (UserId, RoleId, AssignedAt) VALUES (@UserId, 1, GETUTCDATE());
END
ELSE
BEGIN
    PRINT 'Updating user admin@demo.com';
    UPDATE TenantUsers 
    SET TwoFactorEnabled = 0, 
        IsActive = 1,
        PasswordHash = '$2a$11$rBNPU0G4vPCn7e2RP9vy0OoEFq9X6p5Yb5U3HYvWkPr4D7o6eYZOa' -- Admin@123
    WHERE Email = 'admin@demo.com';
END

PRINT 'User admin@demo.com is ready with password Admin@123 and NO 2FA.';
GO

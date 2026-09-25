IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[UserIntegrations]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[UserIntegrations] (
        [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [UserId] INT NOT NULL,
        [Provider] NVARCHAR(50) NOT NULL,
        [TenantId] NVARCHAR(255) NULL,
        [ExternalUserId] NVARCHAR(255) NULL,
        [Email] NVARCHAR(255) NULL,
        [AccessToken] NVARCHAR(MAX) NULL,
        [RefreshToken] NVARCHAR(MAX) NULL,
        [TokenExpiresAt] DATETIME2 NOT NULL,
        [DeltaTokenContacts] NVARCHAR(MAX) NULL,
        [LastSyncAt] DATETIME2 NULL,
        [IsEnabled] BIT NOT NULL DEFAULT 1,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] DATETIME2 NULL,
        CONSTRAINT FK_UserIntegrations_Users FOREIGN KEY (UserId) REFERENCES TenantUsers(Id) ON DELETE CASCADE
    );
    
    CREATE INDEX [IX_UserIntegrations_UserId] ON [UserIntegrations] ([UserId]);
END

PRINT 'UserIntegrations table created successfully.';

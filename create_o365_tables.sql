-- 1. TenantIntegrationSettings Table (Admin Config)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[TenantIntegrationSettings]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[TenantIntegrationSettings] (
        [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [Service] NVARCHAR(50) NOT NULL DEFAULT 'Office365',
        [ClientId] NVARCHAR(255) NULL,
        [ClientSecret] NVARCHAR(MAX) NULL, -- Should be encrypted in app
        [TenantId] NVARCHAR(255) NULL DEFAULT 'common',
        [EnableContactSync] BIT NOT NULL DEFAULT 1,
        [EnableEmailSync] BIT NOT NULL DEFAULT 1,
        [EnableCalendarSync] BIT NOT NULL DEFAULT 1,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] DATETIME2 NULL
    );
    PRINT 'TenantIntegrationSettings table created.';
END

-- 2. UserIntegrations Table (User Tokens & Preferences)
IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[UserIntegrations]') AND type in (N'U'))
BEGIN
    CREATE TABLE [dbo].[UserIntegrations] (
        [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [UserId] INT NOT NULL,
        [Provider] NVARCHAR(50) NOT NULL DEFAULT 'Office365',
        [ExternalUserId] NVARCHAR(255) NULL,
        [Email] NVARCHAR(255) NULL,
        [AccessToken] NVARCHAR(MAX) NULL,
        [RefreshToken] NVARCHAR(MAX) NULL,
        [TokenExpiresAt] DATETIME2 NOT NULL,
        
        -- User Preferences
        [SyncContacts] BIT NOT NULL DEFAULT 1,
        [SyncCalendar] BIT NOT NULL DEFAULT 1,
        [SyncEmails] BIT NOT NULL DEFAULT 1,
        [ContactFolderId] NVARCHAR(255) NULL,
        
        -- Metadata
        [DeltaTokenContacts] NVARCHAR(MAX) NULL,
        [LastSyncAt] DATETIME2 NULL,
        [IsEnabled] BIT NOT NULL DEFAULT 1,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] DATETIME2 NULL,
        
        CONSTRAINT FK_UserIntegrations_Users FOREIGN KEY (UserId) REFERENCES TenantUsers(Id) ON DELETE CASCADE
    );
    
    CREATE INDEX [IX_UserIntegrations_UserId] ON [UserIntegrations] ([UserId]);
    PRINT 'UserIntegrations table created.';
END

using CRM.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Data
{
    public static class DbInitializer
    {
        public static void Initialize(ApplicationDbContext context)
        {
            try
            {
                context.Database.Migrate();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Migration warning: {ex.Message}");
            }

            // Check for Address1 column and add if missing
            try 
            {
                // We use a try-catch block or check existence to safe guard
                // But a simple way for SQL Server is using raw SQL logic or just executing specific ALTER statements that we know are needed.
                // Since EnsureCreated() only works if DB doesn't exist, and here it likely DOES exist but is old, we need to alter.
                
                var connection = context.Database.GetDbConnection();
                connection.Open();
                
                using (var command = connection.CreateCommand())
                {
                    command.CommandText = @"
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Address1' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD Address1 NVARCHAR(100) NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Address2' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD Address2 NVARCHAR(100) NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'City' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD City NVARCHAR(50) NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'State' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD State NVARCHAR(50) NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Zip' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD Zip NVARCHAR(20) NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Country' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD Country NVARCHAR(50) NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'ReferredBy' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD ReferredBy NVARCHAR(100) NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Department' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD Department NVARCHAR(MAX) NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'PreferredContactMethod' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD PreferredContactMethod NVARCHAR(MAX) NULL;
                    
                    -- NEW Act! CRM Fields
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Salutation' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD Salutation NVARCHAR(20) NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'MobilePhone' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD MobilePhone NVARCHAR(20) NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Fax' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD Fax NVARCHAR(20) NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'PhoneExtension' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD PhoneExtension NVARCHAR(10) NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'ReferredById' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD ReferredById INT NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'LastResult' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD LastResult NVARCHAR(MAX) NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Website' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD Website NVARCHAR(255) NULL;
                    IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'LeadScore' AND Object_ID = Object_ID(N'Contacts')) ALTER TABLE Contacts ADD LeadScore INT NULL;
                    
                    -- Marketing Enhancements
                    IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[LeadScoringRules]') AND type in (N'U'))
                    BEGIN
                        IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'UpdatedAt' AND Object_ID = Object_ID(N'LeadScoringRules')) 
                            ALTER TABLE LeadScoringRules ADD UpdatedAt DATETIME2 NULL;
                    END

                    IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[CampaignRecipients]') AND type in (N'U'))
                    BEGIN
                        IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'CurrentStepId' AND Object_ID = Object_ID(N'CampaignRecipients')) 
                            ALTER TABLE CampaignRecipients ADD CurrentStepId INT NULL;
                        IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'NextStepScheduledAt' AND Object_ID = Object_ID(N'CampaignRecipients')) 
                            ALTER TABLE CampaignRecipients ADD NextStepScheduledAt DATETIME2 NULL;
                    END

                    IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[CampaignSteps]') AND type in (N'U'))
                    BEGIN
                        IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'SentCount' AND Object_ID = Object_ID(N'CampaignSteps')) 
                            ALTER TABLE CampaignSteps ADD SentCount INT NOT NULL DEFAULT 0;
                        IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'DeliveredCount' AND Object_ID = Object_ID(N'CampaignSteps')) 
                            ALTER TABLE CampaignSteps ADD DeliveredCount INT NOT NULL DEFAULT 0;
                        IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'OpenCount' AND Object_ID = Object_ID(N'CampaignSteps')) 
                            ALTER TABLE CampaignSteps ADD OpenCount INT NOT NULL DEFAULT 0;
                        IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'ClickCount' AND Object_ID = Object_ID(N'CampaignSteps')) 
                            ALTER TABLE CampaignSteps ADD ClickCount INT NOT NULL DEFAULT 0;
                    END

                    IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[CampaignStepExecutionLogs]') AND type in (N'U'))
                    BEGIN
                        CREATE TABLE [dbo].[CampaignStepExecutionLogs] (
                            [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
                            [CampaignId] INT NOT NULL,
                            [StepId] INT NOT NULL,
                            [RecipientId] INT NOT NULL,
                            [ContactId] INT NULL,
                            [Email] NVARCHAR(255) NOT NULL,
                            [ExecutedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
                            [Status] NVARCHAR(50) NOT NULL,
                            [ErrorMessage] NVARCHAR(MAX) NULL
                        );
                    END

                    IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Users]') AND type in (N'U'))
                    BEGIN
                        CREATE TABLE [dbo].[Users] (
                            [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
                            [Username] NVARCHAR(100) NOT NULL,
                            [FullName] NVARCHAR(100) NOT NULL,
                            [Email] NVARCHAR(100) NOT NULL,
                            [Role] NVARCHAR(50) NOT NULL DEFAULT 'User',
                            [IsActive] BIT NOT NULL DEFAULT 1,
                            [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
                            [LastLogin] DATETIME2 NULL
                        );
                    END

                    IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Activities]') AND type in (N'U'))
                    BEGIN
                        CREATE TABLE [dbo].[Activities] (
                            [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
                            [Subject] NVARCHAR(200) NOT NULL,
                            [Type] NVARCHAR(50) NOT NULL,
                            [StartTime] DATETIME2 NOT NULL,
                            [EndTime] DATETIME2 NOT NULL,
                            [Priority] NVARCHAR(50) NOT NULL DEFAULT 'Medium',
                            [IsCompleted] BIT NOT NULL DEFAULT 0,
                            [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
                            [LastModifiedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
                            [ContactId] INT NULL,
                            [CompanyId] INT NULL,
                            [OpportunityId] INT NULL,
                            CONSTRAINT FK_Activities_Contacts FOREIGN KEY (ContactId) REFERENCES Contacts(Id),
                            CONSTRAINT FK_Activities_Companies FOREIGN KEY (CompanyId) REFERENCES Companies(Id),
                            CONSTRAINT FK_Activities_Opportunities FOREIGN KEY (OpportunityId) REFERENCES Opportunities(Id)
                        );
                    END

                    IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[HistoryItems]') AND type in (N'U'))
                    BEGIN
                        CREATE TABLE [dbo].[HistoryItems] (
                            [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
                            [Type] NVARCHAR(50) NOT NULL,
                            [Result] NVARCHAR(50) NULL,
                            [Regarding] NVARCHAR(200) NOT NULL,
                            [Date] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
                            [DurationMinutes] INT NOT NULL DEFAULT 0,
                            [Details] NVARCHAR(MAX) NULL,
                            [ContactId] INT NULL,
                            [CompanyId] INT NULL,
                            [OpportunityId] INT NULL,
                            CONSTRAINT FK_HistoryItems_Contacts FOREIGN KEY (ContactId) REFERENCES Contacts(Id),
                            CONSTRAINT FK_HistoryItems_Companies FOREIGN KEY (CompanyId) REFERENCES Companies(Id),
                            CONSTRAINT FK_HistoryItems_Opportunities FOREIGN KEY (OpportunityId) REFERENCES Opportunities(Id)
                        );
                    END

                    IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Documents]') AND type in (N'U'))
                    BEGIN
                        CREATE TABLE [dbo].[Documents] (
                            [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
                            [FileName] NVARCHAR(255) NOT NULL,
                            [StoredFileName] NVARCHAR(255) NOT NULL,
                            [ContentType] NVARCHAR(100) NULL,
                            [FileSize] BIGINT NOT NULL,
                            [UploadedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
                            [ContactId] INT NULL,
                            [CompanyId] INT NULL,
                            [GroupId] INT NULL,
                            [OpportunityId] INT NULL,
                            CONSTRAINT FK_Documents_Contacts FOREIGN KEY (ContactId) REFERENCES Contacts(Id),
                            CONSTRAINT FK_Documents_Companies FOREIGN KEY (CompanyId) REFERENCES Companies(Id),
                            CONSTRAINT FK_Documents_Groups FOREIGN KEY (GroupId) REFERENCES Groups(Id),
                            CONSTRAINT FK_Documents_Opportunities FOREIGN KEY (OpportunityId) REFERENCES Opportunities(Id)
                        );
                    END

                         IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'Stage' AND Object_ID = Object_ID(N'Opportunities'))
                    BEGIN
                         SELECT 1; 
                    END

                    -- MANUAL SEEDING FOR EXISTING DATABASES
                    -- 1. Ensure Roles Exist
                    IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Roles]') AND type in (N'U'))
                    BEGIN
                        IF NOT EXISTS (SELECT * FROM [dbo].[Roles] WHERE Name = 'Admin')
                        BEGIN
                             SET IDENTITY_INSERT [dbo].[Roles] ON;
                             INSERT INTO [dbo].[Roles] (Id, Name, Description, IsSystemRole, CreatedAt)
                             VALUES (1, 'Admin', 'Full system access', 1, GETUTCDATE());
                             INSERT INTO [dbo].[Roles] (Id, Name, Description, IsSystemRole, CreatedAt)
                             VALUES (2, 'Manager', 'Can manage users', 1, GETUTCDATE());
                             INSERT INTO [dbo].[Roles] (Id, Name, Description, IsSystemRole, CreatedAt)
                             VALUES (3, 'User', 'Standard user', 1, GETUTCDATE());
                             SET IDENTITY_INSERT [dbo].[Roles] OFF;
                        END
                    END

                    -- 2. Ensure Admin User Exists
                    IF EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[TenantUsers]') AND type in (N'U'))
                    BEGIN
                        -- Rename old admin if exists
                        IF EXISTS (SELECT * FROM [dbo].[TenantUsers] WHERE Email = 'admin@demo.com')
                        BEGIN
                             UPDATE [dbo].[TenantUsers] 
                             SET Email = 'admin@crm.com', 
                                 FullName = 'Relavo Admin',
                                 FirstName = 'Relavo'
                             WHERE Email = 'admin@demo.com';
                        END

                        IF NOT EXISTS (SELECT * FROM [dbo].[TenantUsers] WHERE Email = 'admin@crm.com')
                        BEGIN
                            INSERT INTO [dbo].[TenantUsers] (
                                [Email], [PasswordHash], [FullName], [FirstName], [LastName], 
                                [IsActive], [EmailVerified], [CreatedAt]
                            ) VALUES (
                                'admin@crm.com', 
                                '$2a$11$IqRyDcSNn4hSgaU.m7o9pOQEemsPbwrhvADU7RJF68xvdvUksNBJW', 
                                'Relavo Admin', 'Relavo', 'Admin', 
                                1, 1, GETUTCDATE()
                            );
                            
                            DECLARE @NewUserId INT = (SELECT Id FROM [dbo].[TenantUsers] WHERE Email = 'admin@crm.com');
                            
                            -- Assign Admin Role
                            IF EXISTS (SELECT * FROM [dbo].[Roles] WHERE Name = 'Admin')
                            BEGIN
                                DECLARE @AdminRoleId INT = (SELECT Id FROM [dbo].[Roles] WHERE Name = 'Admin');
                                IF NOT EXISTS (SELECT * FROM [dbo].[UserRoles] WHERE UserId = @NewUserId AND RoleId = @AdminRoleId)
                                BEGIN
                                    INSERT INTO [dbo].[UserRoles] ([UserId], [RoleId], [AssignedAt])
                                    VALUES (@NewUserId, @AdminRoleId, GETUTCDATE());
                                END
                            END
                        END
                        ELSE
                        BEGIN
                             -- Ensure Admin 2FA is disabled for development convenience
                             UPDATE [dbo].[TenantUsers] 
                             SET TwoFactorEnabled = 0 
                             WHERE Email = 'admin@crm.com';

                             -- Also ensure Admin Role is assigned if missing
                             DECLARE @ExistingUserId INT = (SELECT Id FROM [dbo].[TenantUsers] WHERE Email = 'admin@crm.com');
                             IF EXISTS (SELECT * FROM [dbo].[Roles] WHERE Name = 'Admin')
                             BEGIN
                                 DECLARE @ExistingAdminRoleId INT = (SELECT Id FROM [dbo].[Roles] WHERE Name = 'Admin');
                                 IF NOT EXISTS (SELECT * FROM [dbo].[UserRoles] WHERE UserId = @ExistingUserId AND RoleId = @ExistingAdminRoleId)
                                 BEGIN
                                     INSERT INTO [dbo].[UserRoles] ([UserId], [RoleId], [AssignedAt])
                                     VALUES (@ExistingUserId, @ExistingAdminRoleId, GETUTCDATE());
                                 END
                             END
                        END
                    END

                    -- Helpdesk Module
                    IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Tickets]') AND type in (N'U'))
                    BEGIN
                        CREATE TABLE [dbo].[Tickets] (
                            [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
                            [Subject] NVARCHAR(200) NOT NULL,
                            [Description] NVARCHAR(MAX) NULL,
                            [Status] NVARCHAR(50) NOT NULL DEFAULT 'Open',
                            [Priority] NVARCHAR(50) NOT NULL DEFAULT 'Medium',
                            [ContactId] INT NULL,
                            [AssignedToUserId] INT NULL,
                            [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
                            [UpdatedAt] DATETIME2 NULL,
                            [ResolvedAt] DATETIME2 NULL,
                            [ClosedAt] DATETIME2 NULL,
                            CONSTRAINT FK_Tickets_Contacts FOREIGN KEY (ContactId) REFERENCES Contacts(Id),
                            CONSTRAINT FK_Tickets_Users FOREIGN KEY (AssignedToUserId) REFERENCES TenantUsers(Id)
                        );
                    END
                    ELSE
                    BEGIN
                        -- Ensure analytic columns exist in existing table
                        IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'ResolvedAt' AND Object_ID = Object_ID(N'Tickets'))
                            ALTER TABLE [Tickets] ADD [ResolvedAt] DATETIME2 NULL;
                        IF NOT EXISTS(SELECT * FROM sys.columns WHERE Name = N'ClosedAt' AND Object_ID = Object_ID(N'Tickets'))
                            ALTER TABLE [Tickets] ADD [ClosedAt] DATETIME2 NULL;
                    END

                    IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[TicketComments]') AND type in (N'U'))
                    BEGIN
                        CREATE TABLE [dbo].[TicketComments] (
                            [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
                            [TicketId] INT NOT NULL,
                            [UserId] INT NULL,
                            [Body] NVARCHAR(MAX) NOT NULL,
                            [IsInternalNote] BIT NOT NULL DEFAULT 0,
                            [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
                            CONSTRAINT FK_TicketComments_Tickets FOREIGN KEY (TicketId) REFERENCES Tickets(Id) ON DELETE CASCADE,
                            CONSTRAINT FK_TicketComments_Users FOREIGN KEY (UserId) REFERENCES TenantUsers(Id)
                        );
                    END

                    -- Knowledge Base Module
                    IF NOT EXISTS (SELECT * FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[Articles]') AND type in (N'U'))
                    BEGIN
                        CREATE TABLE [dbo].[Articles] (
                            [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
                            [Title] NVARCHAR(200) NOT NULL,
                            [Content] NVARCHAR(MAX) NOT NULL DEFAULT '',
                            [Category] NVARCHAR(100) NOT NULL DEFAULT 'General',
                            [Tags] NVARCHAR(200) NULL,
                            [IsPublished] BIT NOT NULL DEFAULT 0,
                            [AuthorId] INT NULL,
                            [CreatedAt] DATETIME2 NOT NULL DEFAULT GETUTCDATE(),
                            [UpdatedAt] DATETIME2 NULL,
                            CONSTRAINT FK_Articles_Users FOREIGN KEY (AuthorId) REFERENCES TenantUsers(Id)
                        );
                    END
                    ";
                    command.ExecuteNonQuery();
                }
            }
            catch (Exception ex)
            {
                // Log or ignore if it fails (e.g. table doesn't exist yet, which EnsureCreated should handle)
                Console.WriteLine($"DB Update Error: {ex.Message}");
            }
        }

        /// <summary>
        /// Truncates custom fields tables - USE WITH CAUTION! This deletes all custom field data.
        /// Call this method from Program.cs when you want to reset custom fields for testing.
        /// </summary>
        public static void TruncateCustomFieldsTables(ApplicationDbContext context)
        {
            try
            {
                var connection = context.Database.GetDbConnection();
                connection.Open();

                using (var command = connection.CreateCommand())
                {
                    command.CommandText = @"
                    -- Delete all custom field values first (child table)
                    DELETE FROM AppCustomFieldValues;
                    
                    -- Delete all custom field definitions (parent table)
                    DELETE FROM AppCustomFields;
                    
                    -- Reset identity seeds to start from 1
                    DBCC CHECKIDENT ('AppCustomFieldValues', RESEED, 0);
                    DBCC CHECKIDENT ('AppCustomFields', RESEED, 0);
                    ";
                    command.ExecuteNonQuery();
                }

                Console.WriteLine("✅ Custom fields tables truncated successfully!");
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Error truncating custom fields tables: {ex.Message}");
            }
        }
    }
}

IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
CREATE TABLE [Campaigns] (
    [Id] int NOT NULL IDENTITY,
    [Title] nvarchar(200) NOT NULL,
    [Type] nvarchar(max) NOT NULL,
    [Status] nvarchar(max) NOT NULL,
    [Content] nvarchar(max) NULL,
    [ScheduledDate] datetime2 NULL,
    [CreatedAt] datetime2 NOT NULL,
    [SentCount] int NOT NULL,
    [OpenCount] int NOT NULL,
    [ClickCount] int NOT NULL,
    CONSTRAINT [PK_Campaigns] PRIMARY KEY ([Id])
);

CREATE TABLE [Companies] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Industry] nvarchar(max) NULL,
    [Website] nvarchar(max) NULL,
    [Phone] nvarchar(max) NULL,
    [Address] nvarchar(max) NULL,
    [City] nvarchar(max) NULL,
    [State] nvarchar(max) NULL,
    [ZipCode] nvarchar(max) NULL,
    [Country] nvarchar(max) NULL,
    [TickerSymbol] nvarchar(max) NULL,
    [Description] nvarchar(max) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NULL,
    CONSTRAINT [PK_Companies] PRIMARY KEY ([Id])
);

CREATE TABLE [Groups] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(100) NOT NULL,
    [Description] nvarchar(max) NULL,
    [ParentGroupId] int NULL,
    [IsDynamic] bit NOT NULL,
    [DynamicQuery] nvarchar(max) NULL,
    [Category] nvarchar(max) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Groups] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Groups_Groups_ParentGroupId] FOREIGN KEY ([ParentGroupId]) REFERENCES [Groups] ([Id])
);

CREATE TABLE [Users] (
    [Id] int NOT NULL IDENTITY,
    [Username] nvarchar(max) NOT NULL,
    [FullName] nvarchar(max) NOT NULL,
    [Email] nvarchar(max) NOT NULL,
    [Role] nvarchar(max) NOT NULL,
    [IsActive] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastLogin] datetime2 NULL,
    CONSTRAINT [PK_Users] PRIMARY KEY ([Id])
);

CREATE TABLE [Contacts] (
    [Id] int NOT NULL IDENTITY,
    [FirstName] nvarchar(100) NOT NULL,
    [LastName] nvarchar(100) NOT NULL,
    [Email] nvarchar(255) NOT NULL,
    [Phone] nvarchar(20) NOT NULL,
    [JobTitle] nvarchar(200) NULL,
    [CompanyId] int NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NULL,
    [LeadSource] nvarchar(max) NULL,
    [Status] nvarchar(max) NULL,
    [Notes] nvarchar(max) NULL,
    [Address1] nvarchar(100) NULL,
    [Address2] nvarchar(100) NULL,
    [City] nvarchar(50) NULL,
    [State] nvarchar(50) NULL,
    [Zip] nvarchar(20) NULL,
    [Country] nvarchar(50) NULL,
    [ReferredBy] nvarchar(100) NULL,
    [Department] nvarchar(100) NULL,
    [PreferredContactMethod] nvarchar(max) NULL,
    [Salutation] nvarchar(20) NULL,
    [MobilePhone] nvarchar(20) NULL,
    [Fax] nvarchar(20) NULL,
    [PhoneExtension] nvarchar(10) NULL,
    [ReferredById] int NULL,
    [LastResult] nvarchar(max) NULL,
    [Website] nvarchar(255) NULL,
    CONSTRAINT [PK_Contacts] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Contacts_Companies_CompanyId] FOREIGN KEY ([CompanyId]) REFERENCES [Companies] ([Id])
);

CREATE TABLE [Activities] (
    [Id] int NOT NULL IDENTITY,
    [Subject] nvarchar(200) NOT NULL,
    [Type] nvarchar(max) NOT NULL,
    [StartTime] datetime2 NOT NULL,
    [EndTime] datetime2 NOT NULL,
    [IsCompleted] bit NOT NULL,
    [ContactId] int NULL,
    [Priority] nvarchar(max) NULL,
    [Notes] nvarchar(max) NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Activities] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Activities_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id])
);

CREATE TABLE [ContactCustomFields] (
    [Id] int NOT NULL IDENTITY,
    [ContactId] int NOT NULL,
    [Label] nvarchar(max) NOT NULL,
    [Value] nvarchar(max) NOT NULL,
    [Type] nvarchar(max) NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_ContactCustomFields] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ContactCustomFields_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [ContactGroups] (
    [ContactsId] int NOT NULL,
    [GroupsId] int NOT NULL,
    CONSTRAINT [PK_ContactGroups] PRIMARY KEY ([ContactsId], [GroupsId]),
    CONSTRAINT [FK_ContactGroups_Contacts_ContactsId] FOREIGN KEY ([ContactsId]) REFERENCES [Contacts] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_ContactGroups_Groups_GroupsId] FOREIGN KEY ([GroupsId]) REFERENCES [Groups] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [ContactPersonalInfos] (
    [Id] int NOT NULL IDENTITY,
    [ContactId] int NOT NULL,
    [DateOfBirth] datetime2 NULL,
    [Anniversary] datetime2 NULL,
    [Spouse] nvarchar(max) NULL,
    [Children] nvarchar(max) NULL,
    [Education] nvarchar(max) NULL,
    [Hobbies] nvarchar(max) NULL,
    [Achievements] nvarchar(max) NULL,
    [PersonalNotes] nvarchar(max) NULL,
    [LinkedIn] nvarchar(max) NULL,
    [Twitter] nvarchar(max) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_ContactPersonalInfos] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ContactPersonalInfos_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [ContactWebInfos] (
    [Id] int NOT NULL IDENTITY,
    [ContactId] int NOT NULL,
    [Website] nvarchar(max) NULL,
    [Blog] nvarchar(max) NULL,
    [Portfolio] nvarchar(max) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_ContactWebInfos] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ContactWebInfos_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [Opportunities] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Amount] decimal(18,2) NOT NULL,
    [Stage] nvarchar(max) NOT NULL,
    [Probability] float NOT NULL,
    [ExpectedCloseDate] datetime2 NOT NULL,
    [ContactId] int NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NULL,
    [Description] nvarchar(500) NULL,
    [CompanyId] int NULL,
    CONSTRAINT [PK_Opportunities] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Opportunities_Companies_CompanyId] FOREIGN KEY ([CompanyId]) REFERENCES [Companies] ([Id]),
    CONSTRAINT [FK_Opportunities_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id])
);

CREATE TABLE [ContactWebLinks] (
    [Id] int NOT NULL IDENTITY,
    [ContactWebInfoId] int NOT NULL,
    [Label] nvarchar(max) NOT NULL,
    [Url] nvarchar(max) NOT NULL,
    [Type] nvarchar(max) NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_ContactWebLinks] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ContactWebLinks_ContactWebInfos_ContactWebInfoId] FOREIGN KEY ([ContactWebInfoId]) REFERENCES [ContactWebInfos] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [Documents] (
    [Id] int NOT NULL IDENTITY,
    [FileName] nvarchar(max) NOT NULL,
    [StoredFileName] nvarchar(max) NOT NULL,
    [ContentType] nvarchar(max) NOT NULL,
    [FileSize] bigint NOT NULL,
    [UploadedAt] datetime2 NOT NULL,
    [ContactId] int NULL,
    [CompanyId] int NULL,
    [GroupId] int NULL,
    [OpportunityId] int NULL,
    CONSTRAINT [PK_Documents] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Documents_Companies_CompanyId] FOREIGN KEY ([CompanyId]) REFERENCES [Companies] ([Id]),
    CONSTRAINT [FK_Documents_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]),
    CONSTRAINT [FK_Documents_Groups_GroupId] FOREIGN KEY ([GroupId]) REFERENCES [Groups] ([Id]),
    CONSTRAINT [FK_Documents_Opportunities_OpportunityId] FOREIGN KEY ([OpportunityId]) REFERENCES [Opportunities] ([Id])
);

CREATE TABLE [HistoryItems] (
    [Id] int NOT NULL IDENTITY,
    [Type] nvarchar(max) NOT NULL,
    [Result] nvarchar(max) NOT NULL,
    [Regarding] nvarchar(200) NOT NULL,
    [Date] datetime2 NOT NULL,
    [DurationMinutes] int NOT NULL,
    [Details] nvarchar(max) NULL,
    [ContactId] int NULL,
    [CompanyId] int NULL,
    [OpportunityId] int NULL,
    CONSTRAINT [PK_HistoryItems] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_HistoryItems_Companies_CompanyId] FOREIGN KEY ([CompanyId]) REFERENCES [Companies] ([Id]),
    CONSTRAINT [FK_HistoryItems_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]),
    CONSTRAINT [FK_HistoryItems_Opportunities_OpportunityId] FOREIGN KEY ([OpportunityId]) REFERENCES [Opportunities] ([Id])
);

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Address', N'City', N'Country', N'CreatedAt', N'Description', N'Industry', N'LastModifiedAt', N'Name', N'Phone', N'State', N'TickerSymbol', N'Website', N'ZipCode') AND [object_id] = OBJECT_ID(N'[Companies]'))
    SET IDENTITY_INSERT [Companies] ON;
INSERT INTO [Companies] ([Id], [Address], [City], [Country], [CreatedAt], [Description], [Industry], [LastModifiedAt], [Name], [Phone], [State], [TickerSymbol], [Website], [ZipCode])
VALUES (1, NULL, NULL, NULL, '2026-01-01T00:00:00.0000000', NULL, N'Technology', '2026-01-01T00:00:00.0000000', N'ByteSymphony', NULL, NULL, NULL, N'https://bytesymphony.co.in', NULL);
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Address', N'City', N'Country', N'CreatedAt', N'Description', N'Industry', N'LastModifiedAt', N'Name', N'Phone', N'State', N'TickerSymbol', N'Website', N'ZipCode') AND [object_id] = OBJECT_ID(N'[Companies]'))
    SET IDENTITY_INSERT [Companies] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Category', N'CreatedAt', N'Description', N'DynamicQuery', N'IsDynamic', N'Name', N'ParentGroupId', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[Groups]'))
    SET IDENTITY_INSERT [Groups] ON;
INSERT INTO [Groups] ([Id], [Category], [CreatedAt], [Description], [DynamicQuery], [IsDynamic], [Name], [ParentGroupId], [UpdatedAt])
VALUES (1, NULL, '2026-01-01T00:00:00.0000000', N'High value clients', NULL, CAST(0 AS bit), N'VIP Customers', NULL, NULL);
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Category', N'CreatedAt', N'Description', N'DynamicQuery', N'IsDynamic', N'Name', N'ParentGroupId', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[Groups]'))
    SET IDENTITY_INSERT [Groups] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Email', N'FullName', N'IsActive', N'LastLogin', N'Role', N'Username') AND [object_id] = OBJECT_ID(N'[Users]'))
    SET IDENTITY_INSERT [Users] ON;
INSERT INTO [Users] ([Id], [CreatedAt], [Email], [FullName], [IsActive], [LastLogin], [Role], [Username])
VALUES (1, '2026-01-01T00:00:00.0000000', N'admin@nexus-crm.io', N'System Administrator', CAST(1 AS bit), NULL, N'Admin', N'admin'),
(2, '2026-01-01T00:00:00.0000000', N'sameer.mj@gmail.com', N'Sameer MJ', CAST(1 AS bit), NULL, N'Manager', N'sameer'),
(3, '2026-01-05T00:00:00.0000000', N'john.s@nexus-crm.io', N'John Sales', CAST(1 AS bit), NULL, N'User', N'sales1');
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Email', N'FullName', N'IsActive', N'LastLogin', N'Role', N'Username') AND [object_id] = OBJECT_ID(N'[Users]'))
    SET IDENTITY_INSERT [Users] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Address1', N'Address2', N'City', N'CompanyId', N'Country', N'CreatedAt', N'Department', N'Email', N'Fax', N'FirstName', N'JobTitle', N'LastModifiedAt', N'LastName', N'LastResult', N'LeadSource', N'MobilePhone', N'Notes', N'Phone', N'PhoneExtension', N'PreferredContactMethod', N'ReferredBy', N'ReferredById', N'Salutation', N'State', N'Status', N'Website', N'Zip') AND [object_id] = OBJECT_ID(N'[Contacts]'))
    SET IDENTITY_INSERT [Contacts] ON;
INSERT INTO [Contacts] ([Id], [Address1], [Address2], [City], [CompanyId], [Country], [CreatedAt], [Department], [Email], [Fax], [FirstName], [JobTitle], [LastModifiedAt], [LastName], [LastResult], [LeadSource], [MobilePhone], [Notes], [Phone], [PhoneExtension], [PreferredContactMethod], [ReferredBy], [ReferredById], [Salutation], [State], [Status], [Website], [Zip])
VALUES (1, NULL, NULL, NULL, 1, NULL, '2026-01-01T00:00:00.0000000', NULL, N'sameer.mj@gmail.com', NULL, N'Sameer', N'CEO', '2026-01-01T00:00:00.0000000', N'MJ', NULL, N'Direct', NULL, NULL, N'1234567890', NULL, NULL, NULL, NULL, NULL, NULL, N'Active', NULL, NULL);
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Address1', N'Address2', N'City', N'CompanyId', N'Country', N'CreatedAt', N'Department', N'Email', N'Fax', N'FirstName', N'JobTitle', N'LastModifiedAt', N'LastName', N'LastResult', N'LeadSource', N'MobilePhone', N'Notes', N'Phone', N'PhoneExtension', N'PreferredContactMethod', N'ReferredBy', N'ReferredById', N'Salutation', N'State', N'Status', N'Website', N'Zip') AND [object_id] = OBJECT_ID(N'[Contacts]'))
    SET IDENTITY_INSERT [Contacts] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'ContactId', N'CreatedAt', N'EndTime', N'IsCompleted', N'Notes', N'Priority', N'StartTime', N'Subject', N'Type') AND [object_id] = OBJECT_ID(N'[Activities]'))
    SET IDENTITY_INSERT [Activities] ON;
INSERT INTO [Activities] ([Id], [ContactId], [CreatedAt], [EndTime], [IsCompleted], [Notes], [Priority], [StartTime], [Subject], [Type])
VALUES (1, 1, '2026-01-01T00:00:00.0000000', '2026-01-15T10:30:00.0000000', CAST(0 AS bit), NULL, N'High', '2026-01-15T10:00:00.0000000', N'Introductory Call', N'Call');
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'ContactId', N'CreatedAt', N'EndTime', N'IsCompleted', N'Notes', N'Priority', N'StartTime', N'Subject', N'Type') AND [object_id] = OBJECT_ID(N'[Activities]'))
    SET IDENTITY_INSERT [Activities] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CompanyId', N'ContactId', N'Date', N'Details', N'DurationMinutes', N'OpportunityId', N'Regarding', N'Result', N'Type') AND [object_id] = OBJECT_ID(N'[HistoryItems]'))
    SET IDENTITY_INSERT [HistoryItems] ON;
INSERT INTO [HistoryItems] ([Id], [CompanyId], [ContactId], [Date], [Details], [DurationMinutes], [OpportunityId], [Regarding], [Result], [Type])
VALUES (1, NULL, 1, '2026-01-02T14:00:00.0000000', NULL, 5, NULL, N'Follow-up on inquiry', N'Left Message', N'Call'),
(2, NULL, 1, '2026-01-05T10:00:00.0000000', N'Discussed needs for 100 users.', 0, NULL, N'Client requirements gathering', N'Completed', N'Note'),
(3, NULL, 1, '2026-01-08T09:30:00.0000000', NULL, 0, NULL, N'Proposal Document', N'Sent', N'EmailSent');
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CompanyId', N'ContactId', N'Date', N'Details', N'DurationMinutes', N'OpportunityId', N'Regarding', N'Result', N'Type') AND [object_id] = OBJECT_ID(N'[HistoryItems]'))
    SET IDENTITY_INSERT [HistoryItems] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Amount', N'CompanyId', N'ContactId', N'CreatedAt', N'Description', N'ExpectedCloseDate', N'LastModifiedAt', N'Name', N'Probability', N'Stage') AND [object_id] = OBJECT_ID(N'[Opportunities]'))
    SET IDENTITY_INSERT [Opportunities] ON;
INSERT INTO [Opportunities] ([Id], [Amount], [CompanyId], [ContactId], [CreatedAt], [Description], [ExpectedCloseDate], [LastModifiedAt], [Name], [Probability], [Stage])
VALUES (1, 50000.0, NULL, 1, '2026-01-01T00:00:00.0000000', N'Full CRM suite for 100 users', '2026-03-31T00:00:00.0000000', '2026-01-01T00:00:00.0000000', N'Enterprise CRM implementation', 75.0E0, N'Proposal');
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Amount', N'CompanyId', N'ContactId', N'CreatedAt', N'Description', N'ExpectedCloseDate', N'LastModifiedAt', N'Name', N'Probability', N'Stage') AND [object_id] = OBJECT_ID(N'[Opportunities]'))
    SET IDENTITY_INSERT [Opportunities] OFF;

CREATE INDEX [IX_Activities_ContactId] ON [Activities] ([ContactId]);

CREATE INDEX [IX_ContactCustomFields_ContactId] ON [ContactCustomFields] ([ContactId]);

CREATE INDEX [IX_ContactGroups_GroupsId] ON [ContactGroups] ([GroupsId]);

CREATE UNIQUE INDEX [IX_ContactPersonalInfos_ContactId] ON [ContactPersonalInfos] ([ContactId]);

CREATE INDEX [IX_Contacts_CompanyId] ON [Contacts] ([CompanyId]);

CREATE UNIQUE INDEX [IX_ContactWebInfos_ContactId] ON [ContactWebInfos] ([ContactId]);

CREATE INDEX [IX_ContactWebLinks_ContactWebInfoId] ON [ContactWebLinks] ([ContactWebInfoId]);

CREATE INDEX [IX_Documents_CompanyId] ON [Documents] ([CompanyId]);

CREATE INDEX [IX_Documents_ContactId] ON [Documents] ([ContactId]);

CREATE INDEX [IX_Documents_GroupId] ON [Documents] ([GroupId]);

CREATE INDEX [IX_Documents_OpportunityId] ON [Documents] ([OpportunityId]);

CREATE INDEX [IX_Groups_ParentGroupId] ON [Groups] ([ParentGroupId]);

CREATE INDEX [IX_HistoryItems_CompanyId] ON [HistoryItems] ([CompanyId]);

CREATE INDEX [IX_HistoryItems_ContactId] ON [HistoryItems] ([ContactId]);

CREATE INDEX [IX_HistoryItems_OpportunityId] ON [HistoryItems] ([OpportunityId]);

CREATE INDEX [IX_Opportunities_CompanyId] ON [Opportunities] ([CompanyId]);

CREATE INDEX [IX_Opportunities_ContactId] ON [Opportunities] ([ContactId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260114052945_InitialCreate', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [EmailSignatures] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(100) NOT NULL,
    [HtmlContent] nvarchar(max) NOT NULL,
    [IsDefault] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_EmailSignatures] PRIMARY KEY ([Id])
);

CREATE TABLE [EmailTemplates] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Category] nvarchar(100) NOT NULL,
    [Subject] nvarchar(500) NOT NULL,
    [Body] nvarchar(max) NOT NULL,
    [IsActive] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NOT NULL,
    [TimesUsed] int NOT NULL,
    CONSTRAINT [PK_EmailTemplates] PRIMARY KEY ([Id])
);

CREATE TABLE [SentEmails] (
    [Id] int NOT NULL IDENTITY,
    [ToEmail] nvarchar(500) NOT NULL,
    [FromEmail] nvarchar(500) NULL,
    [CcEmails] nvarchar(1000) NULL,
    [BccEmails] nvarchar(1000) NULL,
    [Subject] nvarchar(500) NOT NULL,
    [Body] nvarchar(max) NOT NULL,
    [Attachments] nvarchar(max) NULL,
    [SentAt] datetime2 NOT NULL,
    [WasSent] bit NOT NULL,
    [ErrorMessage] nvarchar(max) NULL,
    [ContactId] int NULL,
    [TemplateId] int NULL,
    CONSTRAINT [PK_SentEmails] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_SentEmails_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]) ON DELETE SET NULL,
    CONSTRAINT [FK_SentEmails_EmailTemplates_TemplateId] FOREIGN KEY ([TemplateId]) REFERENCES [EmailTemplates] ([Id]) ON DELETE SET NULL
);

CREATE TABLE [EmailTrackings] (
    [Id] int NOT NULL IDENTITY,
    [SentEmailId] int NOT NULL,
    [OpenCount] int NOT NULL,
    [FirstOpenedAt] datetime2 NULL,
    [LastOpenedAt] datetime2 NULL,
    [ClickCount] int NOT NULL,
    [FirstClickedAt] datetime2 NULL,
    [LastClickedAt] datetime2 NULL,
    [ClickedLinks] nvarchar(max) NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_EmailTrackings] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_EmailTrackings_SentEmails_SentEmailId] FOREIGN KEY ([SentEmailId]) REFERENCES [SentEmails] ([Id]) ON DELETE CASCADE
);

CREATE UNIQUE INDEX [IX_EmailTrackings_SentEmailId] ON [EmailTrackings] ([SentEmailId]);

CREATE INDEX [IX_SentEmails_ContactId] ON [SentEmails] ([ContactId]);

CREATE INDEX [IX_SentEmails_TemplateId] ON [SentEmails] ([TemplateId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260114115045_AddEmailEntities', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [Opportunities] ADD [DaysInCurrentStage] int NOT NULL DEFAULT 0;

ALTER TABLE [Opportunities] ADD [LastStageChangeDate] datetime2 NULL;

ALTER TABLE [Opportunities] ADD [LostDate] datetime2 NULL;

ALTER TABLE [Opportunities] ADD [LostReason] nvarchar(500) NULL;

ALTER TABLE [Opportunities] ADD [NextAction] nvarchar(500) NULL;

ALTER TABLE [Opportunities] ADD [Source] nvarchar(100) NULL;

ALTER TABLE [Opportunities] ADD [Tags] nvarchar(1000) NULL;

ALTER TABLE [Opportunities] ADD [WeightedValue] decimal(18,2) NOT NULL DEFAULT 0.0;

ALTER TABLE [Opportunities] ADD [WonDate] datetime2 NULL;

CREATE TABLE [StageHistories] (
    [Id] int NOT NULL IDENTITY,
    [OpportunityId] int NOT NULL,
    [FromStage] nvarchar(100) NOT NULL,
    [ToStage] nvarchar(100) NOT NULL,
    [ChangedAt] datetime2 NOT NULL,
    [Reason] nvarchar(500) NULL,
    [ChangedByUserId] int NULL,
    [ChangedById] int NULL,
    [DaysInPreviousStage] int NOT NULL,
    CONSTRAINT [PK_StageHistories] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_StageHistories_Opportunities_OpportunityId] FOREIGN KEY ([OpportunityId]) REFERENCES [Opportunities] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_StageHistories_Users_ChangedById] FOREIGN KEY ([ChangedById]) REFERENCES [Users] ([Id])
);

UPDATE [Opportunities] SET [DaysInCurrentStage] = 0, [LastStageChangeDate] = NULL, [LostDate] = NULL, [LostReason] = NULL, [NextAction] = NULL, [Source] = NULL, [Tags] = NULL, [WeightedValue] = 0.0, [WonDate] = NULL
WHERE [Id] = 1;
SELECT @@ROWCOUNT;


CREATE INDEX [IX_StageHistories_ChangedById] ON [StageHistories] ([ChangedById]);

CREATE INDEX [IX_StageHistories_OpportunityId] ON [StageHistories] ([OpportunityId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260114121630_PipelineEnhancement', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [Permissions] (
    [Id] int NOT NULL IDENTITY,
    [Code] nvarchar(100) NOT NULL,
    [Name] nvarchar(100) NOT NULL,
    [Category] nvarchar(100) NOT NULL,
    [Description] nvarchar(500) NULL,
    CONSTRAINT [PK_Permissions] PRIMARY KEY ([Id])
);

CREATE TABLE [Roles] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(100) NOT NULL,
    [Description] nvarchar(500) NULL,
    [IsSystemRole] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Roles] PRIMARY KEY ([Id])
);

CREATE TABLE [TenantUsers] (
    [Id] int NOT NULL IDENTITY,
    [Email] nvarchar(200) NOT NULL,
    [PasswordHash] nvarchar(200) NOT NULL,
    [FullName] nvarchar(200) NOT NULL,
    [FirstName] nvarchar(100) NULL,
    [LastName] nvarchar(100) NULL,
    [JobTitle] nvarchar(100) NULL,
    [Phone] nvarchar(20) NULL,
    [AvatarUrl] nvarchar(500) NULL,
    [IsActive] bit NOT NULL,
    [EmailVerified] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastLoginAt] datetime2 NULL,
    [CreatedBy] int NULL,
    CONSTRAINT [PK_TenantUsers] PRIMARY KEY ([Id])
);

CREATE TABLE [RolePermissions] (
    [RoleId] int NOT NULL,
    [PermissionId] int NOT NULL,
    CONSTRAINT [PK_RolePermissions] PRIMARY KEY ([RoleId], [PermissionId]),
    CONSTRAINT [FK_RolePermissions_Permissions_PermissionId] FOREIGN KEY ([PermissionId]) REFERENCES [Permissions] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_RolePermissions_Roles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [Roles] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [RefreshTokens] (
    [Id] int NOT NULL IDENTITY,
    [UserId] int NOT NULL,
    [Token] nvarchar(200) NOT NULL,
    [ExpiresAt] datetime2 NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [CreatedByIp] nvarchar(50) NULL,
    [RevokedAt] datetime2 NULL,
    [RevokedByIp] nvarchar(50) NULL,
    [ReplacedByToken] nvarchar(200) NULL,
    CONSTRAINT [PK_RefreshTokens] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_RefreshTokens_TenantUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [TenantUsers] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [UserRoles] (
    [UserId] int NOT NULL,
    [RoleId] int NOT NULL,
    [AssignedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_UserRoles] PRIMARY KEY ([UserId], [RoleId]),
    CONSTRAINT [FK_UserRoles_Roles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [Roles] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_UserRoles_TenantUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [TenantUsers] ([Id]) ON DELETE CASCADE
);

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Category', N'Code', N'Description', N'Name') AND [object_id] = OBJECT_ID(N'[Permissions]'))
    SET IDENTITY_INSERT [Permissions] ON;
INSERT INTO [Permissions] ([Id], [Category], [Code], [Description], [Name])
VALUES (1, N'Contacts', N'contacts.view', NULL, N'View Contacts'),
(2, N'Contacts', N'contacts.create', NULL, N'Create Contacts'),
(3, N'Contacts', N'contacts.edit', NULL, N'Edit Contacts'),
(4, N'Contacts', N'contacts.delete', NULL, N'Delete Contacts'),
(5, N'Contacts', N'contacts.export', NULL, N'Export Contacts'),
(6, N'Contacts', N'contacts.import', NULL, N'Import Contacts'),
(7, N'Companies', N'companies.view', NULL, N'View Companies'),
(8, N'Companies', N'companies.create', NULL, N'Create Companies'),
(9, N'Companies', N'companies.edit', NULL, N'Edit Companies'),
(10, N'Companies', N'companies.delete', NULL, N'Delete Companies'),
(11, N'Opportunities', N'opportunities.view', NULL, N'View Opportunities'),
(12, N'Opportunities', N'opportunities.create', NULL, N'Create Opportunities'),
(13, N'Opportunities', N'opportunities.edit', NULL, N'Edit Opportunities'),
(14, N'Opportunities', N'opportunities.delete', NULL, N'Delete Opportunities'),
(15, N'Opportunities', N'opportunities.pipeline', NULL, N'Access Pipeline'),
(16, N'Activities', N'activities.view', NULL, N'View Activities'),
(17, N'Activities', N'activities.create', NULL, N'Create Activities'),
(18, N'Activities', N'activities.edit', NULL, N'Edit Activities'),
(19, N'Activities', N'activities.delete', NULL, N'Delete Activities'),
(20, N'Reports', N'reports.view', NULL, N'View Reports'),
(21, N'Reports', N'reports.create', NULL, N'Create Reports'),
(22, N'Reports', N'reports.export', NULL, N'Export Reports'),
(23, N'Marketing', N'marketing.view', NULL, N'View Campaigns'),
(24, N'Marketing', N'marketing.create', NULL, N'Create Campaigns'),
(25, N'Marketing', N'marketing.send', NULL, N'Send Campaigns'),
(26, N'Admin', N'admin.users', NULL, N'Manage Users'),
(27, N'Admin', N'admin.roles', NULL, N'Manage Roles'),
(28, N'Admin', N'admin.settings', NULL, N'Manage Settings');
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Category', N'Code', N'Description', N'Name') AND [object_id] = OBJECT_ID(N'[Permissions]'))
    SET IDENTITY_INSERT [Permissions] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Description', N'IsSystemRole', N'Name') AND [object_id] = OBJECT_ID(N'[Roles]'))
    SET IDENTITY_INSERT [Roles] ON;
INSERT INTO [Roles] ([Id], [CreatedAt], [Description], [IsSystemRole], [Name])
VALUES (1, '2026-01-01T00:00:00.0000000', N'Full system access', CAST(1 AS bit), N'Admin'),
(2, '2026-01-01T00:00:00.0000000', N'Can manage users and view reports', CAST(1 AS bit), N'Manager'),
(3, '2026-01-01T00:00:00.0000000', N'Standard user access', CAST(1 AS bit), N'User');
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Description', N'IsSystemRole', N'Name') AND [object_id] = OBJECT_ID(N'[Roles]'))
    SET IDENTITY_INSERT [Roles] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'AvatarUrl', N'CreatedAt', N'CreatedBy', N'Email', N'EmailVerified', N'FirstName', N'FullName', N'IsActive', N'JobTitle', N'LastLoginAt', N'LastName', N'PasswordHash', N'Phone') AND [object_id] = OBJECT_ID(N'[TenantUsers]'))
    SET IDENTITY_INSERT [TenantUsers] ON;
INSERT INTO [TenantUsers] ([Id], [AvatarUrl], [CreatedAt], [CreatedBy], [Email], [EmailVerified], [FirstName], [FullName], [IsActive], [JobTitle], [LastLoginAt], [LastName], [PasswordHash], [Phone])
VALUES (1, NULL, '2026-01-01T00:00:00.0000000', NULL, N'admin@demo.com', CAST(1 AS bit), N'Demo', N'Demo Admin', CAST(1 AS bit), NULL, NULL, N'Admin', N'$2a$11$rBNPU0G4vPCn7e2RP9vy0OoEFq9X6p5Yb5U3HYvWkPr4D7o6eYZOa', NULL);
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'AvatarUrl', N'CreatedAt', N'CreatedBy', N'Email', N'EmailVerified', N'FirstName', N'FullName', N'IsActive', N'JobTitle', N'LastLoginAt', N'LastName', N'PasswordHash', N'Phone') AND [object_id] = OBJECT_ID(N'[TenantUsers]'))
    SET IDENTITY_INSERT [TenantUsers] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'PermissionId', N'RoleId') AND [object_id] = OBJECT_ID(N'[RolePermissions]'))
    SET IDENTITY_INSERT [RolePermissions] ON;
INSERT INTO [RolePermissions] ([PermissionId], [RoleId])
VALUES (1, 1),
(2, 1),
(3, 1),
(4, 1),
(5, 1),
(6, 1),
(7, 1),
(8, 1),
(9, 1),
(10, 1),
(11, 1),
(12, 1),
(13, 1),
(14, 1),
(15, 1),
(16, 1),
(17, 1),
(18, 1),
(19, 1),
(20, 1),
(21, 1),
(22, 1),
(23, 1),
(24, 1),
(25, 1),
(26, 1),
(27, 1),
(28, 1),
(1, 2),
(2, 2),
(3, 2),
(5, 2),
(7, 2),
(8, 2),
(9, 2),
(11, 2),
(12, 2),
(13, 2),
(15, 2),
(16, 2),
(17, 2),
(18, 2);
INSERT INTO [RolePermissions] ([PermissionId], [RoleId])
VALUES (20, 2),
(22, 2),
(26, 2),
(1, 3),
(2, 3),
(3, 3),
(7, 3),
(11, 3),
(12, 3),
(13, 3),
(15, 3),
(16, 3),
(17, 3),
(18, 3),
(20, 3);
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'PermissionId', N'RoleId') AND [object_id] = OBJECT_ID(N'[RolePermissions]'))
    SET IDENTITY_INSERT [RolePermissions] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'RoleId', N'UserId', N'AssignedAt') AND [object_id] = OBJECT_ID(N'[UserRoles]'))
    SET IDENTITY_INSERT [UserRoles] ON;
INSERT INTO [UserRoles] ([RoleId], [UserId], [AssignedAt])
VALUES (1, 1, '2026-01-01T00:00:00.0000000');
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'RoleId', N'UserId', N'AssignedAt') AND [object_id] = OBJECT_ID(N'[UserRoles]'))
    SET IDENTITY_INSERT [UserRoles] OFF;

CREATE UNIQUE INDEX [IX_Permissions_Code] ON [Permissions] ([Code]);

CREATE INDEX [IX_RefreshTokens_UserId] ON [RefreshTokens] ([UserId]);

CREATE INDEX [IX_RolePermissions_PermissionId] ON [RolePermissions] ([PermissionId]);

CREATE INDEX [IX_Roles_Name] ON [Roles] ([Name]);

CREATE UNIQUE INDEX [IX_TenantUsers_Email] ON [TenantUsers] ([Email]);

CREATE INDEX [IX_UserRoles_RoleId] ON [UserRoles] ([RoleId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260114131515_AddAuthEntities', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [EmailTrackings] DROP CONSTRAINT [PK_EmailTrackings];

DROP INDEX [IX_EmailTrackings_SentEmailId] ON [EmailTrackings];

DECLARE @var nvarchar(max);
SELECT @var = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[SentEmails]') AND [c].[name] = N'BccEmails');
IF @var IS NOT NULL EXEC(N'ALTER TABLE [SentEmails] DROP CONSTRAINT ' + @var + ';');
ALTER TABLE [SentEmails] DROP COLUMN [BccEmails];

DECLARE @var1 nvarchar(max);
SELECT @var1 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[SentEmails]') AND [c].[name] = N'CcEmails');
IF @var1 IS NOT NULL EXEC(N'ALTER TABLE [SentEmails] DROP CONSTRAINT ' + @var1 + ';');
ALTER TABLE [SentEmails] DROP COLUMN [CcEmails];

DECLARE @var2 nvarchar(max);
SELECT @var2 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[SentEmails]') AND [c].[name] = N'FromEmail');
IF @var2 IS NOT NULL EXEC(N'ALTER TABLE [SentEmails] DROP CONSTRAINT ' + @var2 + ';');
ALTER TABLE [SentEmails] DROP COLUMN [FromEmail];

DECLARE @var3 nvarchar(max);
SELECT @var3 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[SentEmails]') AND [c].[name] = N'ToEmail');
IF @var3 IS NOT NULL EXEC(N'ALTER TABLE [SentEmails] DROP CONSTRAINT ' + @var3 + ';');
ALTER TABLE [SentEmails] DROP COLUMN [ToEmail];

DECLARE @var4 nvarchar(max);
SELECT @var4 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[SentEmails]') AND [c].[name] = N'WasSent');
IF @var4 IS NOT NULL EXEC(N'ALTER TABLE [SentEmails] DROP CONSTRAINT ' + @var4 + ';');
ALTER TABLE [SentEmails] DROP COLUMN [WasSent];

DECLARE @var5 nvarchar(max);
SELECT @var5 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[EmailTrackings]') AND [c].[name] = N'Id');
IF @var5 IS NOT NULL EXEC(N'ALTER TABLE [EmailTrackings] DROP CONSTRAINT ' + @var5 + ';');
ALTER TABLE [EmailTrackings] DROP COLUMN [Id];

DECLARE @var6 nvarchar(max);
SELECT @var6 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[EmailTrackings]') AND [c].[name] = N'CreatedAt');
IF @var6 IS NOT NULL EXEC(N'ALTER TABLE [EmailTrackings] DROP CONSTRAINT ' + @var6 + ';');
ALTER TABLE [EmailTrackings] DROP COLUMN [CreatedAt];

DECLARE @var7 nvarchar(max);
SELECT @var7 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[EmailTrackings]') AND [c].[name] = N'FirstClickedAt');
IF @var7 IS NOT NULL EXEC(N'ALTER TABLE [EmailTrackings] DROP CONSTRAINT ' + @var7 + ';');
ALTER TABLE [EmailTrackings] DROP COLUMN [FirstClickedAt];

DECLARE @var8 nvarchar(max);
SELECT @var8 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[EmailTrackings]') AND [c].[name] = N'LastClickedAt');
IF @var8 IS NOT NULL EXEC(N'ALTER TABLE [EmailTrackings] DROP CONSTRAINT ' + @var8 + ';');
ALTER TABLE [EmailTrackings] DROP COLUMN [LastClickedAt];

DECLARE @var9 nvarchar(max);
SELECT @var9 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[EmailSignatures]') AND [c].[name] = N'UpdatedAt');
IF @var9 IS NOT NULL EXEC(N'ALTER TABLE [EmailSignatures] DROP CONSTRAINT ' + @var9 + ';');
ALTER TABLE [EmailSignatures] DROP COLUMN [UpdatedAt];

EXEC sp_rename N'[SentEmails].[Attachments]', N'Cc', 'COLUMN';

EXEC sp_rename N'[EmailTemplates].[TimesUsed]', N'CreatedBy', 'COLUMN';

DECLARE @var10 nvarchar(max);
SELECT @var10 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[SentEmails]') AND [c].[name] = N'Subject');
IF @var10 IS NOT NULL EXEC(N'ALTER TABLE [SentEmails] DROP CONSTRAINT ' + @var10 + ';');
ALTER TABLE [SentEmails] ALTER COLUMN [Subject] nvarchar(max) NOT NULL;

ALTER TABLE [SentEmails] ADD [Bcc] nvarchar(max) NULL;

ALTER TABLE [SentEmails] ADD [SentByUserId] int NOT NULL DEFAULT 0;

ALTER TABLE [SentEmails] ADD [Status] nvarchar(max) NOT NULL DEFAULT N'';

ALTER TABLE [SentEmails] ADD [To] nvarchar(max) NOT NULL DEFAULT N'';

DECLARE @var11 nvarchar(max);
SELECT @var11 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[EmailTemplates]') AND [c].[name] = N'UpdatedAt');
IF @var11 IS NOT NULL EXEC(N'ALTER TABLE [EmailTemplates] DROP CONSTRAINT ' + @var11 + ';');
ALTER TABLE [EmailTemplates] ALTER COLUMN [UpdatedAt] datetime2 NULL;

DECLARE @var12 nvarchar(max);
SELECT @var12 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[EmailTemplates]') AND [c].[name] = N'Subject');
IF @var12 IS NOT NULL EXEC(N'ALTER TABLE [EmailTemplates] DROP CONSTRAINT ' + @var12 + ';');
ALTER TABLE [EmailTemplates] ALTER COLUMN [Subject] nvarchar(200) NOT NULL;

DECLARE @var13 nvarchar(max);
SELECT @var13 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[EmailTemplates]') AND [c].[name] = N'Category');
IF @var13 IS NOT NULL EXEC(N'ALTER TABLE [EmailTemplates] DROP CONSTRAINT ' + @var13 + ';');
ALTER TABLE [EmailTemplates] ALTER COLUMN [Category] nvarchar(50) NOT NULL;

ALTER TABLE [EmailSignatures] ADD [UserId] int NOT NULL DEFAULT 0;

ALTER TABLE [EmailTrackings] ADD CONSTRAINT [PK_EmailTrackings] PRIMARY KEY ([SentEmailId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260114175459_UpdateEmailSchema', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
EXEC sp_rename N'[EmailSignatures].[UserId]', N'CreatedBy', 'COLUMN';

EXEC sp_rename N'[EmailSignatures].[HtmlContent]', N'Content', 'COLUMN';

ALTER TABLE [EmailSignatures] ADD [UpdatedAt] datetime2 NULL;

CREATE TABLE [TenantEmailSettings] (
    [Id] int NOT NULL IDENTITY,
    [TenantId] int NULL,
    [SmtpHost] nvarchar(200) NOT NULL,
    [SmtpPort] int NOT NULL,
    [SmtpUsername] nvarchar(200) NOT NULL,
    [SmtpPassword] nvarchar(500) NOT NULL,
    [EnableSsl] bit NOT NULL,
    [FromEmail] nvarchar(200) NOT NULL,
    [FromName] nvarchar(200) NOT NULL,
    [ReplyToEmail] nvarchar(200) NULL,
    [IsActive] bit NOT NULL,
    [IsDefault] bit NOT NULL,
    [ProviderType] nvarchar(50) NOT NULL,
    [IsVerified] bit NOT NULL,
    [LastVerifiedAt] datetime2 NULL,
    [LastVerificationError] nvarchar(1000) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    [CreatedBy] int NULL,
    CONSTRAINT [PK_TenantEmailSettings] PRIMARY KEY ([Id])
);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260115152713_AddTenantEmailSettings', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [Contacts] ADD [ContactSource] nvarchar(100) NULL;

ALTER TABLE [Contacts] ADD [PhotoUrl] nvarchar(500) NULL;

CREATE TABLE [ContactAddresses] (
    [Id] int NOT NULL IDENTITY,
    [ContactId] int NOT NULL,
    [AddressType] nvarchar(50) NOT NULL,
    [Label] nvarchar(100) NULL,
    [Address1] nvarchar(200) NULL,
    [Address2] nvarchar(200) NULL,
    [Address3] nvarchar(200) NULL,
    [City] nvarchar(100) NULL,
    [State] nvarchar(100) NULL,
    [PostalCode] nvarchar(20) NULL,
    [Country] nvarchar(100) NULL,
    [County] nvarchar(100) NULL,
    [IsPrimary] bit NOT NULL,
    [IsVerified] bit NOT NULL,
    [Latitude] decimal(18,2) NULL,
    [Longitude] decimal(18,2) NULL,
    [SortOrder] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_ContactAddresses] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ContactAddresses_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [ContactEmails] (
    [Id] int NOT NULL IDENTITY,
    [ContactId] int NOT NULL,
    [Email] nvarchar(255) NOT NULL,
    [EmailType] nvarchar(50) NOT NULL,
    [Label] nvarchar(100) NULL,
    [IsPrimary] bit NOT NULL,
    [AllowMarketing] bit NOT NULL,
    [OptedOut] bit NOT NULL,
    [IsVerified] bit NOT NULL,
    [BouncedAt] datetime2 NULL,
    [SortOrder] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_ContactEmails] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ContactEmails_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]) ON DELETE CASCADE
);

UPDATE [Contacts] SET [ContactSource] = NULL, [PhotoUrl] = NULL
WHERE [Id] = 1;
SELECT @@ROWCOUNT;


CREATE INDEX [IX_ContactAddresses_ContactId] ON [ContactAddresses] ([ContactId]);

CREATE INDEX [IX_ContactEmails_ContactId] ON [ContactEmails] ([ContactId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260115162153_AddContactEmailsAndAddresses', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
DECLARE @var14 nvarchar(max);
SELECT @var14 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Companies]') AND [c].[name] = N'ZipCode');
IF @var14 IS NOT NULL EXEC(N'ALTER TABLE [Companies] DROP CONSTRAINT ' + @var14 + ';');
ALTER TABLE [Companies] ALTER COLUMN [ZipCode] nvarchar(20) NULL;

DECLARE @var15 nvarchar(max);
SELECT @var15 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Companies]') AND [c].[name] = N'TickerSymbol');
IF @var15 IS NOT NULL EXEC(N'ALTER TABLE [Companies] DROP CONSTRAINT ' + @var15 + ';');
ALTER TABLE [Companies] ALTER COLUMN [TickerSymbol] nvarchar(10) NULL;

DECLARE @var16 nvarchar(max);
SELECT @var16 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Companies]') AND [c].[name] = N'State');
IF @var16 IS NOT NULL EXEC(N'ALTER TABLE [Companies] DROP CONSTRAINT ' + @var16 + ';');
ALTER TABLE [Companies] ALTER COLUMN [State] nvarchar(100) NULL;

DECLARE @var17 nvarchar(max);
SELECT @var17 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Companies]') AND [c].[name] = N'Phone');
IF @var17 IS NOT NULL EXEC(N'ALTER TABLE [Companies] DROP CONSTRAINT ' + @var17 + ';');
ALTER TABLE [Companies] ALTER COLUMN [Phone] nvarchar(20) NULL;

DECLARE @var18 nvarchar(max);
SELECT @var18 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Companies]') AND [c].[name] = N'Country');
IF @var18 IS NOT NULL EXEC(N'ALTER TABLE [Companies] DROP CONSTRAINT ' + @var18 + ';');
ALTER TABLE [Companies] ALTER COLUMN [Country] nvarchar(100) NULL;

DECLARE @var19 nvarchar(max);
SELECT @var19 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Companies]') AND [c].[name] = N'City');
IF @var19 IS NOT NULL EXEC(N'ALTER TABLE [Companies] DROP CONSTRAINT ' + @var19 + ';');
ALTER TABLE [Companies] ALTER COLUMN [City] nvarchar(100) NULL;

DECLARE @var20 nvarchar(max);
SELECT @var20 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Companies]') AND [c].[name] = N'Address');
IF @var20 IS NOT NULL EXEC(N'ALTER TABLE [Companies] DROP CONSTRAINT ' + @var20 + ';');
ALTER TABLE [Companies] ALTER COLUMN [Address] nvarchar(200) NULL;

ALTER TABLE [Companies] ADD [Address2] nvarchar(200) NULL;

ALTER TABLE [Companies] ADD [AnnualRevenue] decimal(18,2) NULL;

ALTER TABLE [Companies] ADD [CompanyType] nvarchar(max) NULL;

ALTER TABLE [Companies] ADD [Email] nvarchar(255) NULL;

ALTER TABLE [Companies] ADD [EmployeeCount] int NULL;

ALTER TABLE [Companies] ADD [Fax] nvarchar(20) NULL;

ALTER TABLE [Companies] ADD [FiscalYearEnd] nvarchar(max) NULL;

ALTER TABLE [Companies] ADD [LogoUrl] nvarchar(500) NULL;

ALTER TABLE [Companies] ADD [NAICSCode] nvarchar(10) NULL;

ALTER TABLE [Companies] ADD [ParentCompanyId] int NULL;

ALTER TABLE [Companies] ADD [SICCode] nvarchar(10) NULL;

ALTER TABLE [Companies] ADD [StockExchange] nvarchar(max) NULL;

ALTER TABLE [Companies] ADD [YearFounded] int NULL;

UPDATE [Companies] SET [Address2] = NULL, [AnnualRevenue] = NULL, [CompanyType] = NULL, [Email] = NULL, [EmployeeCount] = NULL, [Fax] = NULL, [FiscalYearEnd] = NULL, [LogoUrl] = NULL, [NAICSCode] = NULL, [ParentCompanyId] = NULL, [SICCode] = NULL, [StockExchange] = NULL, [YearFounded] = NULL
WHERE [Id] = 1;
SELECT @@ROWCOUNT;


CREATE INDEX [IX_Companies_ParentCompanyId] ON [Companies] ([ParentCompanyId]);

ALTER TABLE [Companies] ADD CONSTRAINT [FK_Companies_Companies_ParentCompanyId] FOREIGN KEY ([ParentCompanyId]) REFERENCES [Companies] ([Id]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260115191621_EnhanceCompanyModel', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
DECLARE @var21 nvarchar(max);
SELECT @var21 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Activities]') AND [c].[name] = N'Priority');
IF @var21 IS NOT NULL EXEC(N'ALTER TABLE [Activities] DROP CONSTRAINT ' + @var21 + ';');
ALTER TABLE [Activities] ALTER COLUMN [Priority] nvarchar(20) NULL;

ALTER TABLE [Activities] ADD [Attendees] nvarchar(1000) NULL;

ALTER TABLE [Activities] ADD [Category] nvarchar(50) NULL;

ALTER TABLE [Activities] ADD [Color] nvarchar(20) NULL;

ALTER TABLE [Activities] ADD [CompanyId] int NULL;

ALTER TABLE [Activities] ADD [CompletedAt] datetime2 NULL;

ALTER TABLE [Activities] ADD [HasReminder] bit NOT NULL DEFAULT CAST(0 AS bit);

ALTER TABLE [Activities] ADD [IsAllDay] bit NOT NULL DEFAULT CAST(0 AS bit);

ALTER TABLE [Activities] ADD [IsPrivate] bit NOT NULL DEFAULT CAST(0 AS bit);

ALTER TABLE [Activities] ADD [IsRecurring] bit NOT NULL DEFAULT CAST(0 AS bit);

ALTER TABLE [Activities] ADD [LastModifiedAt] datetime2 NULL;

ALTER TABLE [Activities] ADD [Location] nvarchar(500) NULL;

ALTER TABLE [Activities] ADD [MeetingLink] nvarchar(500) NULL;

ALTER TABLE [Activities] ADD [OpportunityId] int NULL;

ALTER TABLE [Activities] ADD [Outcome] nvarchar(500) NULL;

ALTER TABLE [Activities] ADD [OwnerId] int NULL;

ALTER TABLE [Activities] ADD [RecurrenceCount] int NULL;

ALTER TABLE [Activities] ADD [RecurrenceDays] nvarchar(50) NULL;

ALTER TABLE [Activities] ADD [RecurrenceEndDate] datetime2 NULL;

ALTER TABLE [Activities] ADD [RecurrenceInterval] int NOT NULL DEFAULT 0;

ALTER TABLE [Activities] ADD [RecurrencePattern] nvarchar(20) NULL;

ALTER TABLE [Activities] ADD [ReminderMinutesBefore] int NOT NULL DEFAULT 0;

ALTER TABLE [Activities] ADD [ReminderSent] bit NOT NULL DEFAULT CAST(0 AS bit);

ALTER TABLE [Activities] ADD [Result] nvarchar(50) NULL;

ALTER TABLE [Activities] ADD [SeriesId] int NULL;

UPDATE [Activities] SET [Attendees] = NULL, [Category] = NULL, [Color] = NULL, [CompanyId] = NULL, [CompletedAt] = NULL, [HasReminder] = CAST(0 AS bit), [IsAllDay] = CAST(0 AS bit), [IsPrivate] = CAST(0 AS bit), [IsRecurring] = CAST(0 AS bit), [LastModifiedAt] = NULL, [Location] = NULL, [MeetingLink] = NULL, [OpportunityId] = NULL, [Outcome] = NULL, [OwnerId] = NULL, [RecurrenceCount] = NULL, [RecurrenceDays] = NULL, [RecurrenceEndDate] = NULL, [RecurrenceInterval] = 1, [RecurrencePattern] = NULL, [ReminderMinutesBefore] = 15, [ReminderSent] = CAST(0 AS bit), [Result] = NULL, [SeriesId] = NULL
WHERE [Id] = 1;
SELECT @@ROWCOUNT;


CREATE INDEX [IX_Activities_CompanyId] ON [Activities] ([CompanyId]);

CREATE INDEX [IX_Activities_OpportunityId] ON [Activities] ([OpportunityId]);

CREATE INDEX [IX_Activities_SeriesId] ON [Activities] ([SeriesId]);

ALTER TABLE [Activities] ADD CONSTRAINT [FK_Activities_Activities_SeriesId] FOREIGN KEY ([SeriesId]) REFERENCES [Activities] ([Id]);

ALTER TABLE [Activities] ADD CONSTRAINT [FK_Activities_Companies_CompanyId] FOREIGN KEY ([CompanyId]) REFERENCES [Companies] ([Id]);

ALTER TABLE [Activities] ADD CONSTRAINT [FK_Activities_Opportunities_OpportunityId] FOREIGN KEY ([OpportunityId]) REFERENCES [Opportunities] ([Id]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260115193942_EnhanceActivityModel', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
DECLARE @var22 nvarchar(max);
SELECT @var22 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Opportunities]') AND [c].[name] = N'Stage');
IF @var22 IS NOT NULL EXEC(N'ALTER TABLE [Opportunities] DROP CONSTRAINT ' + @var22 + ';');
ALTER TABLE [Opportunities] ALTER COLUMN [Stage] nvarchar(50) NOT NULL;

DECLARE @var23 nvarchar(max);
SELECT @var23 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Opportunities]') AND [c].[name] = N'LostReason');
IF @var23 IS NOT NULL EXEC(N'ALTER TABLE [Opportunities] DROP CONSTRAINT ' + @var23 + ';');
ALTER TABLE [Opportunities] ALTER COLUMN [LostReason] nvarchar(100) NULL;

DECLARE @var24 nvarchar(max);
SELECT @var24 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Opportunities]') AND [c].[name] = N'Description');
IF @var24 IS NOT NULL EXEC(N'ALTER TABLE [Opportunities] DROP CONSTRAINT ' + @var24 + ';');
ALTER TABLE [Opportunities] ALTER COLUMN [Description] nvarchar(2000) NULL;

ALTER TABLE [Opportunities] ADD [ActualCloseDate] datetime2 NULL;

ALTER TABLE [Opportunities] ADD [CompetitivePosition] nvarchar(50) NULL;

ALTER TABLE [Opportunities] ADD [Competitors] nvarchar(1000) NULL;

ALTER TABLE [Opportunities] ADD [Currency] nvarchar(20) NULL;

ALTER TABLE [Opportunities] ADD [DealHealth] nvarchar(20) NULL;

ALTER TABLE [Opportunities] ADD [DealScore] int NOT NULL DEFAULT 0;

ALTER TABLE [Opportunities] ADD [ForecastCategory] nvarchar(50) NULL;

ALTER TABLE [Opportunities] ADD [NextActionDate] datetime2 NULL;

ALTER TABLE [Opportunities] ADD [NextActionOwner] nvarchar(200) NULL;

ALTER TABLE [Opportunities] ADD [Owner] nvarchar(200) NULL;

ALTER TABLE [Opportunities] ADD [OwnerId] int NULL;

ALTER TABLE [Opportunities] ADD [PrimaryCompetitor] nvarchar(200) NULL;

ALTER TABLE [Opportunities] ADD [RecurringValue] decimal(18,2) NULL;

ALTER TABLE [Opportunities] ADD [RiskFactors] nvarchar(500) NULL;

ALTER TABLE [Opportunities] ADD [TotalDaysToClose] int NOT NULL DEFAULT 0;

ALTER TABLE [Opportunities] ADD [Type] nvarchar(100) NULL;

ALTER TABLE [Opportunities] ADD [WinLossNotes] nvarchar(500) NULL;

ALTER TABLE [Opportunities] ADD [WinReason] nvarchar(100) NULL;

CREATE TABLE [OpportunityProducts] (
    [Id] int NOT NULL IDENTITY,
    [OpportunityId] int NOT NULL,
    [ProductName] nvarchar(200) NOT NULL,
    [ProductCode] nvarchar(50) NULL,
    [Quantity] int NOT NULL,
    [UnitPrice] decimal(18,2) NOT NULL,
    [Discount] decimal(18,2) NULL,
    [DiscountType] nvarchar(20) NULL,
    [TotalPrice] decimal(18,2) NOT NULL,
    [Description] nvarchar(500) NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_OpportunityProducts] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_OpportunityProducts_Opportunities_OpportunityId] FOREIGN KEY ([OpportunityId]) REFERENCES [Opportunities] ([Id]) ON DELETE CASCADE
);

UPDATE [Opportunities] SET [ActualCloseDate] = NULL, [CompetitivePosition] = NULL, [Competitors] = NULL, [Currency] = N'USD', [DealHealth] = N'Healthy', [DealScore] = 75, [ForecastCategory] = N'Commit', [NextAction] = N'Send proposal document', [NextActionDate] = '2026-01-20T00:00:00.0000000', [NextActionOwner] = NULL, [Owner] = NULL, [OwnerId] = NULL, [PrimaryCompetitor] = NULL, [RecurringValue] = NULL, [RiskFactors] = NULL, [Source] = N'Referral', [TotalDaysToClose] = 0, [Type] = N'New Business', [WeightedValue] = 37500.0, [WinLossNotes] = NULL, [WinReason] = NULL
WHERE [Id] = 1;
SELECT @@ROWCOUNT;


CREATE INDEX [IX_OpportunityProducts_OpportunityId] ON [OpportunityProducts] ([OpportunityId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260116032948_EnhancedOpportunityModule', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
DECLARE @var25 nvarchar(max);
SELECT @var25 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[SentEmails]') AND [c].[name] = N'Subject');
IF @var25 IS NOT NULL EXEC(N'ALTER TABLE [SentEmails] DROP CONSTRAINT ' + @var25 + ';');
ALTER TABLE [SentEmails] ALTER COLUMN [Subject] nvarchar(500) NOT NULL;

DECLARE @var26 nvarchar(max);
SELECT @var26 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[SentEmails]') AND [c].[name] = N'Status');
IF @var26 IS NOT NULL EXEC(N'ALTER TABLE [SentEmails] DROP CONSTRAINT ' + @var26 + ';');
ALTER TABLE [SentEmails] ALTER COLUMN [Status] nvarchar(50) NOT NULL;

DECLARE @var27 nvarchar(max);
SELECT @var27 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[SentEmails]') AND [c].[name] = N'ErrorMessage');
IF @var27 IS NOT NULL EXEC(N'ALTER TABLE [SentEmails] DROP CONSTRAINT ' + @var27 + ';');
ALTER TABLE [SentEmails] ALTER COLUMN [ErrorMessage] nvarchar(1000) NULL;

ALTER TABLE [SentEmails] ADD [AttachmentsJson] nvarchar(2000) NULL;

ALTER TABLE [SentEmails] ADD [CreatedAt] datetime2 NOT NULL DEFAULT '0001-01-01T00:00:00.0000000';

ALTER TABLE [SentEmails] ADD [HasAttachments] bit NOT NULL DEFAULT CAST(0 AS bit);

ALTER TABLE [SentEmails] ADD [IsScheduled] bit NOT NULL DEFAULT CAST(0 AS bit);

ALTER TABLE [SentEmails] ADD [ReadReceiptAt] datetime2 NULL;

ALTER TABLE [SentEmails] ADD [ReadReceiptReceived] bit NOT NULL DEFAULT CAST(0 AS bit);

ALTER TABLE [SentEmails] ADD [RequestReadReceipt] bit NOT NULL DEFAULT CAST(0 AS bit);

ALTER TABLE [SentEmails] ADD [ScheduleSent] bit NOT NULL DEFAULT CAST(0 AS bit);

ALTER TABLE [SentEmails] ADD [ScheduledFor] datetime2 NULL;

CREATE TABLE [EmailAttachments] (
    [Id] int NOT NULL IDENTITY,
    [SentEmailId] int NOT NULL,
    [FileName] nvarchar(255) NOT NULL,
    [ContentType] nvarchar(100) NULL,
    [FileSize] bigint NOT NULL,
    [StoragePath] nvarchar(500) NULL,
    [StorageType] nvarchar(50) NOT NULL,
    [UploadedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_EmailAttachments] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_EmailAttachments_SentEmails_SentEmailId] FOREIGN KEY ([SentEmailId]) REFERENCES [SentEmails] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [ScheduledEmails] (
    [Id] int NOT NULL IDENTITY,
    [To] nvarchar(max) NOT NULL,
    [Cc] nvarchar(max) NULL,
    [Bcc] nvarchar(max) NULL,
    [Subject] nvarchar(500) NOT NULL,
    [Body] nvarchar(max) NOT NULL,
    [ContactId] int NULL,
    [TemplateId] int NULL,
    [CreatedByUserId] int NOT NULL,
    [ScheduledFor] datetime2 NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [Status] nvarchar(50) NOT NULL,
    [ProcessedAt] datetime2 NULL,
    [ErrorMessage] nvarchar(1000) NULL,
    [RequestReadReceipt] bit NOT NULL,
    [AttachmentsJson] nvarchar(2000) NULL,
    [Timezone] nvarchar(100) NULL,
    CONSTRAINT [PK_ScheduledEmails] PRIMARY KEY ([Id])
);

CREATE INDEX [IX_EmailAttachments_SentEmailId] ON [EmailAttachments] ([SentEmailId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260116035520_EmailEnhancements', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
DROP TABLE [Campaigns];

CREATE TABLE [LeadScoringRules] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Description] nvarchar(500) NULL,
    [Category] nvarchar(50) NOT NULL,
    [TriggerType] nvarchar(100) NOT NULL,
    [PointsValue] int NOT NULL,
    [IsActive] bit NOT NULL,
    [Conditions] nvarchar(max) NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_LeadScoringRules] PRIMARY KEY ([Id])
);

CREATE TABLE [MarketingLists] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Description] nvarchar(500) NULL,
    [Type] nvarchar(50) NOT NULL,
    [Status] nvarchar(50) NOT NULL,
    [DynamicCriteria] nvarchar(max) NULL,
    [MemberCount] int NOT NULL,
    [RequireDoubleOptIn] bit NOT NULL,
    [UnsubscribeUrl] nvarchar(500) NULL,
    [CreatedByUserId] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    [LastSyncedAt] datetime2 NULL,
    CONSTRAINT [PK_MarketingLists] PRIMARY KEY ([Id])
);

CREATE TABLE [SuppressionEntries] (
    [Id] int NOT NULL IDENTITY,
    [Email] nvarchar(255) NOT NULL,
    [Type] nvarchar(50) NOT NULL,
    [Reason] nvarchar(500) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [CampaignId] int NULL,
    CONSTRAINT [PK_SuppressionEntries] PRIMARY KEY ([Id])
);

CREATE TABLE [MarketingCampaigns] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Description] nvarchar(500) NULL,
    [Type] nvarchar(50) NOT NULL,
    [Status] nvarchar(50) NOT NULL,
    [Subject] nvarchar(500) NULL,
    [HtmlContent] nvarchar(max) NULL,
    [PlainTextContent] nvarchar(max) NULL,
    [TemplateId] int NULL,
    [MarketingListId] int NULL,
    [ScheduledFor] datetime2 NULL,
    [StartedAt] datetime2 NULL,
    [CompletedAt] datetime2 NULL,
    [Timezone] nvarchar(100) NULL,
    [IsABTest] bit NOT NULL,
    [VariantASubject] nvarchar(500) NULL,
    [VariantAContent] nvarchar(max) NULL,
    [VariantBSubject] nvarchar(500) NULL,
    [VariantBContent] nvarchar(max) NULL,
    [ABTestSamplePercentage] int NOT NULL,
    [WinningVariant] int NULL,
    [RecipientCount] int NOT NULL,
    [SentCount] int NOT NULL,
    [DeliveredCount] int NOT NULL,
    [OpenCount] int NOT NULL,
    [UniqueOpenCount] int NOT NULL,
    [ClickCount] int NOT NULL,
    [UniqueClickCount] int NOT NULL,
    [BounceCount] int NOT NULL,
    [UnsubscribeCount] int NOT NULL,
    [SpamReportCount] int NOT NULL,
    [Budget] decimal(18,2) NULL,
    [Revenue] decimal(18,2) NULL,
    [ConversionCount] int NULL,
    [CreatedByUserId] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    [Tags] nvarchar(1000) NULL,
    CONSTRAINT [PK_MarketingCampaigns] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_MarketingCampaigns_MarketingLists_MarketingListId] FOREIGN KEY ([MarketingListId]) REFERENCES [MarketingLists] ([Id])
);

CREATE TABLE [MarketingListMembers] (
    [Id] int NOT NULL IDENTITY,
    [MarketingListId] int NOT NULL,
    [ContactId] int NULL,
    [Email] nvarchar(255) NOT NULL,
    [FirstName] nvarchar(100) NULL,
    [LastName] nvarchar(100) NULL,
    [Status] nvarchar(50) NOT NULL,
    [SubscribedAt] datetime2 NOT NULL,
    [UnsubscribedAt] datetime2 NULL,
    [UnsubscribeReason] nvarchar(100) NULL,
    [IsConfirmed] bit NOT NULL,
    [ConfirmedAt] datetime2 NULL,
    [ConfirmationToken] nvarchar(100) NULL,
    [BounceCount] int NOT NULL,
    [LastBounceAt] datetime2 NULL,
    [BounceType] nvarchar(50) NULL,
    [LeadScore] int NULL,
    [Source] nvarchar(100) NULL,
    [CustomFields] nvarchar(1000) NULL,
    CONSTRAINT [PK_MarketingListMembers] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_MarketingListMembers_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]),
    CONSTRAINT [FK_MarketingListMembers_MarketingLists_MarketingListId] FOREIGN KEY ([MarketingListId]) REFERENCES [MarketingLists] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [CampaignRecipients] (
    [Id] int NOT NULL IDENTITY,
    [CampaignId] int NOT NULL,
    [Email] nvarchar(255) NOT NULL,
    [ContactId] int NULL,
    [MarketingListMemberId] int NULL,
    [Status] nvarchar(50) NOT NULL,
    [SentAt] datetime2 NULL,
    [DeliveredAt] datetime2 NULL,
    [FirstOpenedAt] datetime2 NULL,
    [LastOpenedAt] datetime2 NULL,
    [FirstClickedAt] datetime2 NULL,
    [LastClickedAt] datetime2 NULL,
    [BouncedAt] datetime2 NULL,
    [UnsubscribedAt] datetime2 NULL,
    [OpenCount] int NOT NULL,
    [ClickCount] int NOT NULL,
    [ClickedLinks] nvarchar(2000) NULL,
    [BounceType] nvarchar(50) NULL,
    [BounceMessage] nvarchar(500) NULL,
    [Variant] int NULL,
    [DeviceType] nvarchar(50) NULL,
    [Location] nvarchar(100) NULL,
    CONSTRAINT [PK_CampaignRecipients] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_CampaignRecipients_MarketingCampaigns_CampaignId] FOREIGN KEY ([CampaignId]) REFERENCES [MarketingCampaigns] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_CampaignRecipients_CampaignId] ON [CampaignRecipients] ([CampaignId]);

CREATE INDEX [IX_MarketingCampaigns_MarketingListId] ON [MarketingCampaigns] ([MarketingListId]);

CREATE INDEX [IX_MarketingListMembers_ContactId] ON [MarketingListMembers] ([ContactId]);

CREATE INDEX [IX_MarketingListMembers_MarketingListId] ON [MarketingListMembers] ([MarketingListId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260116040416_MarketingAutomation', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [SavedReports] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Description] nvarchar(500) NULL,
    [Category] nvarchar(50) NOT NULL,
    [ReportType] nvarchar(50) NOT NULL,
    [Configuration] nvarchar(max) NULL,
    [Columns] nvarchar(max) NULL,
    [Filters] nvarchar(max) NULL,
    [Sorting] nvarchar(max) NULL,
    [Grouping] nvarchar(max) NULL,
    [ChartSettings] nvarchar(max) NULL,
    [IsPublic] bit NOT NULL,
    [CreatedByUserId] int NOT NULL,
    [IsScheduled] bit NOT NULL,
    [ScheduleFrequency] nvarchar(50) NULL,
    [ScheduleRecipients] nvarchar(255) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    [LastRunAt] datetime2 NULL,
    [RunCount] int NOT NULL,
    CONSTRAINT [PK_SavedReports] PRIMARY KEY ([Id])
);

CREATE TABLE [ReportExecutionLogs] (
    [Id] int NOT NULL IDENTITY,
    [SavedReportId] int NULL,
    [ReportName] nvarchar(200) NOT NULL,
    [ExportFormat] nvarchar(50) NOT NULL,
    [RowCount] int NOT NULL,
    [ExecutionTimeMs] int NOT NULL,
    [ExecutedByUserId] int NOT NULL,
    [ExecutedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_ReportExecutionLogs] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ReportExecutionLogs_SavedReports_SavedReportId] FOREIGN KEY ([SavedReportId]) REFERENCES [SavedReports] ([Id])
);

CREATE INDEX [IX_ReportExecutionLogs_SavedReportId] ON [ReportExecutionLogs] ([SavedReportId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260116060255_ReportingModule', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [Products] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [SKU] nvarchar(50) NULL,
    [Category] nvarchar(100) NULL,
    [Description] nvarchar(2000) NULL,
    [Price] decimal(18,2) NOT NULL,
    [Cost] decimal(18,2) NULL,
    [Currency] nvarchar(10) NOT NULL,
    [IsTaxable] bit NOT NULL,
    [TaxRate] decimal(5,2) NULL,
    [BillingFrequency] nvarchar(50) NULL,
    [IsActive] bit NOT NULL,
    [StockQuantity] int NULL,
    [TrackInventory] bit NOT NULL,
    [ImageUrl] nvarchar(500) NULL,
    [ExternalId] nvarchar(500) NULL,
    [Tags] nvarchar(1000) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NULL,
    CONSTRAINT [PK_Products] PRIMARY KEY ([Id])
);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260116140938_AddProductCatalog', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
DECLARE @var28 nvarchar(max);
SELECT @var28 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Contacts]') AND [c].[name] = N'Phone');
IF @var28 IS NOT NULL EXEC(N'ALTER TABLE [Contacts] DROP CONSTRAINT ' + @var28 + ';');
ALTER TABLE [Contacts] ALTER COLUMN [Phone] nvarchar(20) NULL;

DECLARE @var29 nvarchar(max);
SELECT @var29 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Contacts]') AND [c].[name] = N'Email');
IF @var29 IS NOT NULL EXEC(N'ALTER TABLE [Contacts] DROP CONSTRAINT ' + @var29 + ';');
ALTER TABLE [Contacts] ALTER COLUMN [Email] nvarchar(255) NULL;

CREATE TABLE [Quotes] (
    [Id] int NOT NULL IDENTITY,
    [Subject] nvarchar(200) NOT NULL,
    [QuoteNumber] nvarchar(50) NOT NULL,
    [Status] nvarchar(20) NOT NULL,
    [ContactId] int NULL,
    [CompanyId] int NULL,
    [OpportunityId] int NULL,
    [QuoteDate] datetime2 NOT NULL,
    [ExpirationDate] datetime2 NULL,
    [SentDate] datetime2 NULL,
    [ViewedDate] datetime2 NULL,
    [AcceptedDate] datetime2 NULL,
    [DeclinedDate] datetime2 NULL,
    [Subtotal] decimal(18,2) NOT NULL,
    [DiscountPercent] decimal(5,2) NOT NULL,
    [DiscountAmount] decimal(18,2) NOT NULL,
    [TaxAmount] decimal(18,2) NOT NULL,
    [ShippingAmount] decimal(18,2) NOT NULL,
    [Total] decimal(18,2) NOT NULL,
    [Currency] nvarchar(3) NOT NULL,
    [PaymentTerms] nvarchar(50) NOT NULL,
    [TermsAndConditions] nvarchar(max) NULL,
    [Notes] nvarchar(max) NULL,
    [RecipientName] nvarchar(200) NULL,
    [RecipientEmail] nvarchar(255) NULL,
    [RecipientAddress] nvarchar(500) NULL,
    [ViewCount] int NOT NULL,
    [AcceptedByName] nvarchar(max) NULL,
    [AcceptedByEmail] nvarchar(max) NULL,
    [DeclineReason] nvarchar(max) NULL,
    [Version] int NOT NULL,
    [ParentQuoteId] int NULL,
    [OwnerId] int NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Quotes] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Quotes_Companies_CompanyId] FOREIGN KEY ([CompanyId]) REFERENCES [Companies] ([Id]),
    CONSTRAINT [FK_Quotes_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]),
    CONSTRAINT [FK_Quotes_Opportunities_OpportunityId] FOREIGN KEY ([OpportunityId]) REFERENCES [Opportunities] ([Id])
);

CREATE TABLE [QuoteLineItems] (
    [Id] int NOT NULL IDENTITY,
    [QuoteId] int NOT NULL,
    [ProductId] int NULL,
    [Name] nvarchar(200) NOT NULL,
    [SKU] nvarchar(50) NULL,
    [Description] nvarchar(max) NULL,
    [Quantity] decimal(18,4) NOT NULL,
    [UnitOfMeasure] nvarchar(20) NOT NULL,
    [UnitPrice] decimal(18,2) NOT NULL,
    [Cost] decimal(18,2) NOT NULL,
    [DiscountPercent] decimal(5,2) NOT NULL,
    [DiscountAmount] decimal(18,2) NOT NULL,
    [IsTaxable] bit NOT NULL,
    [TaxRate] decimal(5,2) NOT NULL,
    [TaxAmount] decimal(18,2) NOT NULL,
    [LineTotal] decimal(18,2) NOT NULL,
    [LineTotalWithTax] decimal(18,2) NOT NULL,
    [SortOrder] int NOT NULL,
    [GroupName] nvarchar(100) NULL,
    [Notes] nvarchar(max) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_QuoteLineItems] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_QuoteLineItems_Products_ProductId] FOREIGN KEY ([ProductId]) REFERENCES [Products] ([Id]),
    CONSTRAINT [FK_QuoteLineItems_Quotes_QuoteId] FOREIGN KEY ([QuoteId]) REFERENCES [Quotes] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_QuoteLineItems_ProductId] ON [QuoteLineItems] ([ProductId]);

CREATE INDEX [IX_QuoteLineItems_QuoteId] ON [QuoteLineItems] ([QuoteId]);

CREATE INDEX [IX_Quotes_CompanyId] ON [Quotes] ([CompanyId]);

CREATE INDEX [IX_Quotes_ContactId] ON [Quotes] ([ContactId]);

CREATE INDEX [IX_Quotes_OpportunityId] ON [Quotes] ([OpportunityId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260116202813_AddQuoteManagement', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [WorkflowRules] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Description] nvarchar(max) NULL,
    [IsActive] bit NOT NULL,
    [TriggerType] nvarchar(50) NOT NULL,
    [EntityType] nvarchar(50) NOT NULL,
    [TriggerConditions] nvarchar(max) NULL,
    [ActionType] nvarchar(50) NOT NULL,
    [ActionParameters] nvarchar(max) NULL,
    [Priority] int NOT NULL,
    [DelayMinutes] int NOT NULL,
    [StopOnError] bit NOT NULL,
    [RetryCount] int NOT NULL,
    [ExecutionCount] int NOT NULL,
    [SuccessCount] int NOT NULL,
    [FailureCount] int NOT NULL,
    [LastExecutedAt] datetime2 NULL,
    [CreatedById] int NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_WorkflowRules] PRIMARY KEY ([Id])
);

CREATE TABLE [WorkflowExecutionLogs] (
    [Id] int NOT NULL IDENTITY,
    [WorkflowRuleId] int NOT NULL,
    [Status] nvarchar(50) NOT NULL,
    [EntityId] int NULL,
    [EntityType] nvarchar(50) NULL,
    [StartedAt] datetime2 NOT NULL,
    [CompletedAt] datetime2 NULL,
    [InputData] nvarchar(max) NULL,
    [OutputData] nvarchar(max) NULL,
    [ErrorMessage] nvarchar(max) NULL,
    [RetryAttempt] int NOT NULL,
    CONSTRAINT [PK_WorkflowExecutionLogs] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_WorkflowExecutionLogs_WorkflowRules_WorkflowRuleId] FOREIGN KEY ([WorkflowRuleId]) REFERENCES [WorkflowRules] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_WorkflowExecutionLogs_WorkflowRuleId] ON [WorkflowExecutionLogs] ([WorkflowRuleId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260117035013_AddWorkflowAutomation', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [CustomFieldDefinitions] (
    [Id] int NOT NULL IDENTITY,
    [EntityType] nvarchar(50) NOT NULL,
    [FieldName] nvarchar(100) NOT NULL,
    [FieldKey] nvarchar(100) NOT NULL,
    [FieldType] nvarchar(50) NOT NULL,
    [IsRequired] bit NOT NULL,
    [OptionsJson] nvarchar(max) NULL,
    [SortOrder] int NOT NULL,
    [IsActive] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_CustomFieldDefinitions] PRIMARY KEY ([Id])
);

CREATE TABLE [CustomFieldValues] (
    [Id] int NOT NULL IDENTITY,
    [CustomFieldDefinitionId] int NOT NULL,
    [EntityId] int NOT NULL,
    [EntityType] nvarchar(50) NOT NULL,
    [Value] nvarchar(max) NULL,
    [ValueNum] decimal(18,2) NULL,
    [ValueDate] datetime2 NULL,
    [UpdatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_CustomFieldValues] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_CustomFieldValues_CustomFieldDefinitions_CustomFieldDefinitionId] FOREIGN KEY ([CustomFieldDefinitionId]) REFERENCES [CustomFieldDefinitions] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_CustomFieldValues_CustomFieldDefinitionId] ON [CustomFieldValues] ([CustomFieldDefinitionId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260117044857_AddCustomFields', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260117122533_AddReportingModule_Initial', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [SavedSearches] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(100) NOT NULL,
    [EntityType] nvarchar(50) NOT NULL,
    [CriteriaJson] nvarchar(max) NOT NULL,
    [Description] nvarchar(max) NOT NULL,
    [IsPublic] bit NOT NULL,
    [UserId] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastUsedAt] datetime2 NULL,
    CONSTRAINT [PK_SavedSearches] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_SavedSearches_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_SavedSearches_UserId] ON [SavedSearches] ([UserId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260117154214_AddSavedSearchTable', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [Quotes] ADD [PublicToken] uniqueidentifier NOT NULL DEFAULT '00000000-0000-0000-0000-000000000000';

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260118085136_AddQuotePublicToken', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [WebForms] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Description] nvarchar(max) NULL,
    [FormFieldsJson] nvarchar(max) NOT NULL,
    [SubmitButtonText] nvarchar(max) NOT NULL,
    [SuccessMessage] nvarchar(max) NOT NULL,
    [RedirectUrl] nvarchar(max) NULL,
    [MarketingListId] int NULL,
    [CreateContact] bit NOT NULL,
    [CreateActivity] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_WebForms] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_WebForms_MarketingLists_MarketingListId] FOREIGN KEY ([MarketingListId]) REFERENCES [MarketingLists] ([Id])
);

CREATE TABLE [LandingPages] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Slug] nvarchar(200) NOT NULL,
    [Description] nvarchar(max) NULL,
    [Status] nvarchar(max) NOT NULL,
    [HtmlContent] nvarchar(max) NULL,
    [JsonContent] nvarchar(max) NULL,
    [Theme] nvarchar(max) NULL,
    [SeoTitle] nvarchar(max) NULL,
    [SeoDescription] nvarchar(max) NULL,
    [VisitCount] int NOT NULL,
    [SubmissionCount] int NOT NULL,
    [WebFormId] int NULL,
    [CreatedAt] datetime2 NOT NULL,
    [PublishedAt] datetime2 NULL,
    [CreatedByUserId] int NOT NULL,
    CONSTRAINT [PK_LandingPages] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_LandingPages_WebForms_WebFormId] FOREIGN KEY ([WebFormId]) REFERENCES [WebForms] ([Id])
);

CREATE TABLE [LandingPageSubmissions] (
    [Id] int NOT NULL IDENTITY,
    [LandingPageId] int NOT NULL,
    [ContactId] int NULL,
    [SubmittedDataJson] nvarchar(max) NOT NULL,
    [IPAddress] nvarchar(max) NULL,
    [SubmittedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_LandingPageSubmissions] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_LandingPageSubmissions_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]),
    CONSTRAINT [FK_LandingPageSubmissions_LandingPages_LandingPageId] FOREIGN KEY ([LandingPageId]) REFERENCES [LandingPages] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_LandingPages_WebFormId] ON [LandingPages] ([WebFormId]);

CREATE INDEX [IX_LandingPageSubmissions_ContactId] ON [LandingPageSubmissions] ([ContactId]);

CREATE INDEX [IX_LandingPageSubmissions_LandingPageId] ON [LandingPageSubmissions] ([LandingPageId]);

CREATE INDEX [IX_WebForms_MarketingListId] ON [WebForms] ([MarketingListId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260118170536_AddLandingPages', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [WebForms] ADD [AssignToUserId] int NULL;

ALTER TABLE [Contacts] ADD [OwnerId] int NULL;

UPDATE [Contacts] SET [OwnerId] = NULL
WHERE [Id] = 1;
SELECT @@ROWCOUNT;


INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260118175942_AddLeadAssignmentFields', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260119064740_AddLeadOwner', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260119065335_FixContactIdentity', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [Contacts] ADD [LeadScore] int NOT NULL DEFAULT 0;

UPDATE [Contacts] SET [LeadScore] = 0
WHERE [Id] = 1;
SELECT @@ROWCOUNT;


INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260119084430_AddLeadScoreToContact', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [WorkflowExecutionLogs] ADD [ScheduledExecutionTime] datetime2 NULL;

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260119085901_AddWorkflowScheduledTime', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [CampaignRecipients] ADD [CurrentStepId] int NULL;

ALTER TABLE [CampaignRecipients] ADD [NextStepScheduledAt] datetime2 NULL;

CREATE TABLE [CampaignSteps] (
    [Id] int NOT NULL IDENTITY,
    [CampaignId] int NOT NULL,
    [Name] nvarchar(100) NOT NULL,
    [OrderIndex] int NOT NULL,
    [DelayMinutes] int NOT NULL,
    [TemplateId] int NULL,
    [Subject] nvarchar(500) NULL,
    [HtmlContent] nvarchar(max) NULL,
    [PlainTextContent] nvarchar(max) NULL,
    CONSTRAINT [PK_CampaignSteps] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_CampaignSteps_MarketingCampaigns_CampaignId] FOREIGN KEY ([CampaignId]) REFERENCES [MarketingCampaigns] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_CampaignRecipients_CurrentStepId] ON [CampaignRecipients] ([CurrentStepId]);

CREATE INDEX [IX_CampaignSteps_CampaignId] ON [CampaignSteps] ([CampaignId]);

ALTER TABLE [CampaignRecipients] ADD CONSTRAINT [FK_CampaignRecipients_CampaignSteps_CurrentStepId] FOREIGN KEY ([CurrentStepId]) REFERENCES [CampaignSteps] ([Id]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260119091059_AddDripCampaignEntities', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [Quotes] ADD [QuoteTemplateId] int NULL;

ALTER TABLE [LeadScoringRules] ADD [UpdatedAt] datetime2 NULL;

ALTER TABLE [CampaignSteps] ADD [ClickCount] int NOT NULL DEFAULT 0;

ALTER TABLE [CampaignSteps] ADD [DeliveredCount] int NOT NULL DEFAULT 0;

ALTER TABLE [CampaignSteps] ADD [OpenCount] int NOT NULL DEFAULT 0;

ALTER TABLE [CampaignSteps] ADD [SentCount] int NOT NULL DEFAULT 0;

CREATE TABLE [CampaignStepExecutionLogs] (
    [Id] int NOT NULL IDENTITY,
    [CampaignId] int NOT NULL,
    [StepId] int NOT NULL,
    [RecipientId] int NOT NULL,
    [ContactId] int NULL,
    [Email] nvarchar(max) NOT NULL,
    [ExecutedAt] datetime2 NOT NULL,
    [Status] nvarchar(max) NOT NULL,
    [ErrorMessage] nvarchar(max) NULL,
    CONSTRAINT [PK_CampaignStepExecutionLogs] PRIMARY KEY ([Id])
);

CREATE TABLE [QuoteTemplates] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(100) NOT NULL,
    [CompanyName] nvarchar(200) NOT NULL,
    [CompanyAddress] nvarchar(500) NOT NULL,
    [CompanyLogoUrl] nvarchar(max) NULL,
    [PrimaryColor] nvarchar(20) NOT NULL,
    [SecondaryColor] nvarchar(20) NOT NULL,
    [TextColor] nvarchar(max) NULL,
    [ShowSku] bit NOT NULL,
    [ShowQuantity] bit NOT NULL,
    [ShowDiscountColumn] bit NOT NULL,
    [ShowTaxSummary] bit NOT NULL,
    [ShowShipping] bit NOT NULL,
    [ShowNotes] bit NOT NULL,
    [DefaultTerms] nvarchar(max) NULL,
    [DefaultFooter] nvarchar(max) NULL,
    [IsDefault] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_QuoteTemplates] PRIMARY KEY ([Id])
);

CREATE TABLE [SalesQuotas] (
    [Id] int NOT NULL IDENTITY,
    [UserId] int NOT NULL,
    [Amount] decimal(18,2) NOT NULL,
    [PeriodType] nvarchar(20) NOT NULL,
    [FiscalYear] int NOT NULL,
    [PeriodNumber] int NOT NULL,
    [StartDate] datetime2 NOT NULL,
    [EndDate] datetime2 NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_SalesQuotas] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_SalesQuotas_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_Quotes_QuoteTemplateId] ON [Quotes] ([QuoteTemplateId]);

CREATE INDEX [IX_SalesQuotas_UserId] ON [SalesQuotas] ([UserId]);

ALTER TABLE [Quotes] ADD CONSTRAINT [FK_Quotes_QuoteTemplates_QuoteTemplateId] FOREIGN KEY ([QuoteTemplateId]) REFERENCES [QuoteTemplates] ([Id]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260119190247_SalesForecastFinal', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260120064217_MarketingModule', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260120072242_AddDesignJsonToEmailTemplate', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [EmailTemplates] ADD [DesignJson] nvarchar(max) NULL;

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260120093849_AddDesignJsonField', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [AppCustomFields] (
    [Id] int NOT NULL IDENTITY,
    [EntityType] nvarchar(max) NOT NULL,
    [FieldName] nvarchar(max) NOT NULL,
    [DisplayName] nvarchar(max) NOT NULL,
    [FieldType] int NOT NULL,
    [IsRequired] bit NOT NULL,
    [IsActive] bit NOT NULL,
    [DefaultValue] nvarchar(max) NULL,
    [ValidationRules] nvarchar(max) NULL,
    [Options] nvarchar(max) NULL,
    [DisplayOrder] int NOT NULL,
    [SectionName] nvarchar(max) NULL,
    [HelpText] nvarchar(max) NULL,
    [CreatedBy] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_AppCustomFields] PRIMARY KEY ([Id])
);

CREATE TABLE [AppCustomFieldValues] (
    [Id] int NOT NULL IDENTITY,
    [CustomFieldId] int NOT NULL,
    [EntityId] int NOT NULL,
    [EntityType] nvarchar(max) NOT NULL,
    [TextValue] nvarchar(max) NULL,
    [NumberValue] decimal(18,2) NULL,
    [DateValue] datetime2 NULL,
    [BooleanValue] bit NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_AppCustomFieldValues] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_AppCustomFieldValues_AppCustomFields_CustomFieldId] FOREIGN KEY ([CustomFieldId]) REFERENCES [AppCustomFields] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_AppCustomFieldValues_CustomFieldId] ON [AppCustomFieldValues] ([CustomFieldId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260121071733_AddAppCustomFields', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [FilterPresets] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Description] nvarchar(100) NULL,
    [EntityType] nvarchar(50) NOT NULL,
    [FilterJson] nvarchar(max) NOT NULL,
    [IsSystem] bit NOT NULL,
    [IsShared] bit NOT NULL,
    [CreatedByUserId] int NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_FilterPresets] PRIMARY KEY ([Id])
);

CREATE TABLE [LeadAssignmentRules] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [IsActive] bit NOT NULL,
    [Priority] int NOT NULL,
    [AssignmentType] nvarchar(50) NOT NULL,
    [Criteria] nvarchar(1000) NULL,
    [AssignToUserIds] nvarchar(1000) NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NULL,
    [LastAssignedIndex] int NULL,
    CONSTRAINT [PK_LeadAssignmentRules] PRIMARY KEY ([Id])
);

CREATE TABLE [SearchHistories] (
    [Id] int NOT NULL IDENTITY,
    [UserId] int NOT NULL,
    [Query] nvarchar(500) NOT NULL,
    [EntityType] nvarchar(50) NULL,
    [SearchedAt] datetime2 NOT NULL,
    [ResultCount] int NOT NULL,
    CONSTRAINT [PK_SearchHistories] PRIMARY KEY ([Id])
);

CREATE TABLE [SearchSavedSearches] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Description] nvarchar(100) NULL,
    [EntityType] nvarchar(50) NOT NULL,
    [QueryJson] nvarchar(max) NOT NULL,
    [IsShared] bit NOT NULL,
    [IsDefault] bit NOT NULL,
    [IsFavorite] bit NOT NULL,
    [CreatedByUserId] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NULL,
    [LastUsedAt] datetime2 NULL,
    [UseCount] int NOT NULL,
    CONSTRAINT [PK_SearchSavedSearches] PRIMARY KEY ([Id])
);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260122130457_AddSearchModule', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [Documents] ADD [AccessCount] int NOT NULL DEFAULT 0;

ALTER TABLE [Documents] ADD [Category] nvarchar(max) NULL;

ALTER TABLE [Documents] ADD [Description] nvarchar(max) NULL;

ALTER TABLE [Documents] ADD [ExpiresAt] datetime2 NULL;

ALTER TABLE [Documents] ADD [IsPublic] bit NOT NULL DEFAULT CAST(0 AS bit);

ALTER TABLE [Documents] ADD [LastAccessedAt] datetime2 NULL;

ALTER TABLE [Documents] ADD [ParentDocumentId] int NULL;

ALTER TABLE [Documents] ADD [Tags] nvarchar(max) NULL;

ALTER TABLE [Documents] ADD [UploadedByUserId] int NULL;

ALTER TABLE [Documents] ADD [Version] int NOT NULL DEFAULT 0;

CREATE INDEX [IX_Documents_ParentDocumentId] ON [Documents] ([ParentDocumentId]);

ALTER TABLE [Documents] ADD CONSTRAINT [FK_Documents_Documents_ParentDocumentId] FOREIGN KEY ([ParentDocumentId]) REFERENCES [Documents] ([Id]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260122190908_EnhanceDocumentManagement', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260123045712_AddCustomFieldsTables', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [ContactRelationships] (
    [Id] int NOT NULL IDENTITY,
    [TenantId] int NOT NULL,
    [ContactId] int NOT NULL,
    [RelatedContactId] int NOT NULL,
    [RelationshipType] nvarchar(50) NOT NULL,
    [Notes] nvarchar(500) NULL,
    [IsPrimary] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_ContactRelationships] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ContactRelationships_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]) ON DELETE NO ACTION,
    CONSTRAINT [FK_ContactRelationships_Contacts_RelatedContactId] FOREIGN KEY ([RelatedContactId]) REFERENCES [Contacts] ([Id]) ON DELETE NO ACTION
);

CREATE TABLE [ContactReminders] (
    [Id] int NOT NULL IDENTITY,
    [TenantId] int NOT NULL,
    [ContactId] int NOT NULL,
    [ReminderType] nvarchar(50) NOT NULL,
    [EventDate] datetime2 NOT NULL,
    [DaysBefore] int NOT NULL,
    [Title] nvarchar(200) NULL,
    [Notes] nvarchar(500) NULL,
    [IsActive] bit NOT NULL,
    [IsRecurring] bit NOT NULL,
    [LastTriggered] datetime2 NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_ContactReminders] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ContactReminders_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [SecondaryContacts] (
    [Id] int NOT NULL IDENTITY,
    [TenantId] int NOT NULL,
    [PrimaryContactId] int NOT NULL,
    [FirstName] nvarchar(100) NOT NULL,
    [LastName] nvarchar(100) NOT NULL,
    [Title] nvarchar(100) NULL,
    [Department] nvarchar(100) NULL,
    [Role] nvarchar(50) NOT NULL,
    [Phone] nvarchar(50) NULL,
    [Mobile] nvarchar(50) NULL,
    [Email] nvarchar(100) NULL,
    [Notes] nvarchar(500) NULL,
    [IsPrimary] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_SecondaryContacts] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_SecondaryContacts_Contacts_PrimaryContactId] FOREIGN KEY ([PrimaryContactId]) REFERENCES [Contacts] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_ContactRelationships_ContactId] ON [ContactRelationships] ([ContactId]);

CREATE INDEX [IX_ContactRelationships_RelatedContactId] ON [ContactRelationships] ([RelatedContactId]);

CREATE INDEX [IX_ContactReminders_ContactId] ON [ContactReminders] ([ContactId]);

CREATE INDEX [IX_SecondaryContacts_PrimaryContactId] ON [SecondaryContacts] ([PrimaryContactId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260123192930_Week4_ContactRelationshipsAndReminders', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [ScheduledReports] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Frequency] nvarchar(50) NOT NULL,
    [DayOfWeek] int NULL,
    [DayOfMonth] int NULL,
    [RunAtHour] int NOT NULL,
    [Recipients] nvarchar(500) NOT NULL,
    [Format] nvarchar(10) NOT NULL,
    [ReportType] nvarchar(50) NOT NULL,
    [StandardReportName] nvarchar(50) NULL,
    [SavedReportId] int NULL,
    [IsActive] bit NOT NULL,
    [LastRunAt] datetime2 NULL,
    [NextRunAt] datetime2 NOT NULL,
    [CreatedByUserId] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_ScheduledReports] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ScheduledReports_SavedReports_SavedReportId] FOREIGN KEY ([SavedReportId]) REFERENCES [SavedReports] ([Id])
);

CREATE INDEX [IX_ScheduledReports_SavedReportId] ON [ScheduledReports] ([SavedReportId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260127074808_AddScheduledReports', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [Tickets] (
    [Id] int NOT NULL IDENTITY,
    [Subject] nvarchar(max) NOT NULL,
    [Description] nvarchar(max) NOT NULL,
    [Status] nvarchar(max) NOT NULL,
    [Priority] nvarchar(max) NOT NULL,
    [ContactId] int NULL,
    [AssignedToUserId] int NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Tickets] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Tickets_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]),
    CONSTRAINT [FK_Tickets_Users_AssignedToUserId] FOREIGN KEY ([AssignedToUserId]) REFERENCES [Users] ([Id])
);

CREATE TABLE [TicketComments] (
    [Id] int NOT NULL IDENTITY,
    [TicketId] int NOT NULL,
    [UserId] int NULL,
    [Body] nvarchar(max) NOT NULL,
    [IsInternalNote] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_TicketComments] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_TicketComments_Tickets_TicketId] FOREIGN KEY ([TicketId]) REFERENCES [Tickets] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_TicketComments_Users_UserId] FOREIGN KEY ([UserId]) REFERENCES [Users] ([Id])
);

CREATE INDEX [IX_TicketComments_TicketId] ON [TicketComments] ([TicketId]);

CREATE INDEX [IX_TicketComments_UserId] ON [TicketComments] ([UserId]);

CREATE INDEX [IX_Tickets_AssignedToUserId] ON [Tickets] ([AssignedToUserId]);

CREATE INDEX [IX_Tickets_ContactId] ON [Tickets] ([ContactId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260130174535_AddHelpdeskModule', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
DECLARE @var30 nvarchar(max);
SELECT @var30 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Users]') AND [c].[name] = N'RecoveryCodes');
IF @var30 IS NOT NULL EXEC(N'ALTER TABLE [Users] DROP CONSTRAINT ' + @var30 + ';');
ALTER TABLE [Users] DROP COLUMN [RecoveryCodes];

DECLARE @var31 nvarchar(max);
SELECT @var31 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Users]') AND [c].[name] = N'TwoFactorEnabled');
IF @var31 IS NOT NULL EXEC(N'ALTER TABLE [Users] DROP CONSTRAINT ' + @var31 + ';');
ALTER TABLE [Users] DROP COLUMN [TwoFactorEnabled];

DECLARE @var32 nvarchar(max);
SELECT @var32 = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Users]') AND [c].[name] = N'TwoFactorSecret');
IF @var32 IS NOT NULL EXEC(N'ALTER TABLE [Users] DROP CONSTRAINT ' + @var32 + ';');
ALTER TABLE [Users] DROP COLUMN [TwoFactorSecret];

ALTER TABLE [Tickets] ADD [ClosedAt] datetime2 NULL;

ALTER TABLE [Tickets] ADD [ResolvedAt] datetime2 NULL;

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260130185840_AddTicketResolutionDates', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [Articles] (
    [Id] int NOT NULL IDENTITY,
    [Title] nvarchar(200) NOT NULL,
    [Content] nvarchar(max) NOT NULL,
    [Category] nvarchar(100) NOT NULL,
    [Tags] nvarchar(200) NULL,
    [IsPublished] bit NOT NULL,
    [AuthorId] int NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Articles] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Articles_TenantUsers_AuthorId] FOREIGN KEY ([AuthorId]) REFERENCES [TenantUsers] ([Id])
);

CREATE INDEX [IX_Articles_AuthorId] ON [Articles] ([AuthorId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260131172125_AddQuoteTemplates', N'10.0.1');

COMMIT;
GO


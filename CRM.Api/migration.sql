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

CREATE TABLE [AuditLogs] (
    [Id] int NOT NULL IDENTITY,
    [UserId] int NULL,
    [UserName] nvarchar(max) NULL,
    [Action] nvarchar(max) NOT NULL,
    [EntityName] nvarchar(max) NOT NULL,
    [EntityId] nvarchar(max) NULL,
    [Changes] nvarchar(max) NULL,
    [Timestamp] datetime2 NOT NULL,
    [IpAddress] nvarchar(max) NULL,
    CONSTRAINT [PK_AuditLogs] PRIMARY KEY ([Id])
);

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

CREATE TABLE [Companies] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [ParentCompanyId] int NULL,
    [Industry] nvarchar(max) NULL,
    [SICCode] nvarchar(10) NULL,
    [NAICSCode] nvarchar(10) NULL,
    [AnnualRevenue] decimal(18,2) NULL,
    [EmployeeCount] int NULL,
    [FiscalYearEnd] nvarchar(max) NULL,
    [Website] nvarchar(max) NULL,
    [Phone] nvarchar(20) NULL,
    [Fax] nvarchar(20) NULL,
    [Email] nvarchar(255) NULL,
    [Address] nvarchar(200) NULL,
    [Address2] nvarchar(200) NULL,
    [City] nvarchar(100) NULL,
    [State] nvarchar(100) NULL,
    [ZipCode] nvarchar(20) NULL,
    [Country] nvarchar(100) NULL,
    [TickerSymbol] nvarchar(10) NULL,
    [StockExchange] nvarchar(max) NULL,
    [Description] nvarchar(max) NULL,
    [LogoUrl] nvarchar(500) NULL,
    [CompanyType] nvarchar(max) NULL,
    [YearFounded] int NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NULL,
    CONSTRAINT [PK_Companies] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Companies_Companies_ParentCompanyId] FOREIGN KEY ([ParentCompanyId]) REFERENCES [Companies] ([Id])
);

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

CREATE TABLE [EmailSignatures] (
    [Id] int NOT NULL IDENTITY,
    [CreatedBy] int NOT NULL,
    [Name] nvarchar(100) NOT NULL,
    [Content] nvarchar(max) NOT NULL,
    [IsDefault] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_EmailSignatures] PRIMARY KEY ([Id])
);

CREATE TABLE [EmailTemplates] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Subject] nvarchar(200) NOT NULL,
    [Body] nvarchar(max) NOT NULL,
    [Category] nvarchar(50) NOT NULL,
    [DesignJson] nvarchar(max) NULL,
    [IsActive] bit NOT NULL,
    [CreatedBy] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_EmailTemplates] PRIMARY KEY ([Id])
);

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
    [UpdatedAt] datetime2 NULL,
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

CREATE TABLE [Permissions] (
    [Id] int NOT NULL IDENTITY,
    [Code] nvarchar(100) NOT NULL,
    [Name] nvarchar(100) NOT NULL,
    [Category] nvarchar(100) NOT NULL,
    [Description] nvarchar(500) NULL,
    CONSTRAINT [PK_Permissions] PRIMARY KEY ([Id])
);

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

CREATE TABLE [Roles] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(100) NOT NULL,
    [Description] nvarchar(500) NULL,
    [IsSystemRole] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Roles] PRIMARY KEY ([Id])
);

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

CREATE TABLE [SuppressionEntries] (
    [Id] int NOT NULL IDENTITY,
    [Email] nvarchar(255) NOT NULL,
    [Type] nvarchar(50) NOT NULL,
    [Reason] nvarchar(500) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [CampaignId] int NULL,
    CONSTRAINT [PK_SuppressionEntries] PRIMARY KEY ([Id])
);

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
    [TwoFactorEnabled] bit NOT NULL,
    [TwoFactorSecret] nvarchar(max) NULL,
    [TwoFactorRecoveryCodes] nvarchar(max) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastLoginAt] datetime2 NULL,
    [CreatedBy] int NULL,
    CONSTRAINT [PK_TenantUsers] PRIMARY KEY ([Id])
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

CREATE TABLE [Webhooks] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(max) NOT NULL,
    [Url] nvarchar(max) NOT NULL,
    [Events] nvarchar(max) NOT NULL,
    [Secret] nvarchar(max) NOT NULL,
    [IsActive] bit NOT NULL,
    [Description] nvarchar(max) NULL,
    [TriggerCount] int NOT NULL,
    [LastTriggeredAt] datetime2 NULL,
    [LastError] nvarchar(max) NULL,
    [FailureCount] int NOT NULL,
    [CustomHeaders] nvarchar(max) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_Webhooks] PRIMARY KEY ([Id])
);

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

CREATE TABLE [AppCustomFieldValues] (
    [Id] int NOT NULL IDENTITY,
    [CustomFieldId] int NOT NULL,
    [EntityId] int NOT NULL,
    [EntityType] nvarchar(max) NOT NULL,
    [TextValue] nvarchar(max) NULL,
    [NumberValue] decimal(18,4) NULL,
    [DateValue] datetime2 NULL,
    [BooleanValue] bit NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_AppCustomFieldValues] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_AppCustomFieldValues_AppCustomFields_CustomFieldId] FOREIGN KEY ([CustomFieldId]) REFERENCES [AppCustomFields] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [Contacts] (
    [Id] int NOT NULL IDENTITY,
    [FirstName] nvarchar(100) NOT NULL,
    [LastName] nvarchar(100) NOT NULL,
    [Email] nvarchar(255) NULL,
    [Phone] nvarchar(20) NULL,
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
    [PhotoUrl] nvarchar(500) NULL,
    [ContactSource] nvarchar(100) NULL,
    [LeadScore] int NOT NULL,
    [OwnerId] int NULL,
    CONSTRAINT [PK_Contacts] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Contacts_Companies_CompanyId] FOREIGN KEY ([CompanyId]) REFERENCES [Companies] ([Id])
);

CREATE TABLE [CustomFieldValues] (
    [Id] int NOT NULL IDENTITY,
    [CustomFieldDefinitionId] int NOT NULL,
    [EntityId] int NOT NULL,
    [EntityType] nvarchar(50) NOT NULL,
    [Value] nvarchar(max) NULL,
    [ValueNum] decimal(18,4) NULL,
    [ValueDate] datetime2 NULL,
    [UpdatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_CustomFieldValues] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_CustomFieldValues_CustomFieldDefinitions_CustomFieldDefinitionId] FOREIGN KEY ([CustomFieldDefinitionId]) REFERENCES [CustomFieldDefinitions] ([Id]) ON DELETE CASCADE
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
    [AssignToUserId] int NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_WebForms] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_WebForms_MarketingLists_MarketingListId] FOREIGN KEY ([MarketingListId]) REFERENCES [MarketingLists] ([Id])
);

CREATE TABLE [RolePermissions] (
    [RoleId] int NOT NULL,
    [PermissionId] int NOT NULL,
    CONSTRAINT [PK_RolePermissions] PRIMARY KEY ([RoleId], [PermissionId]),
    CONSTRAINT [FK_RolePermissions_Permissions_PermissionId] FOREIGN KEY ([PermissionId]) REFERENCES [Permissions] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_RolePermissions_Roles_RoleId] FOREIGN KEY ([RoleId]) REFERENCES [Roles] ([Id]) ON DELETE CASCADE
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

CREATE TABLE [WebhookLogs] (
    [Id] int NOT NULL IDENTITY,
    [WebhookId] int NOT NULL,
    [EventType] nvarchar(max) NOT NULL,
    [Payload] nvarchar(max) NOT NULL,
    [StatusCode] int NOT NULL,
    [Response] nvarchar(max) NULL,
    [Success] bit NOT NULL,
    [ErrorMessage] nvarchar(max) NULL,
    [AttemptNumber] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_WebhookLogs] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_WebhookLogs_Webhooks_WebhookId] FOREIGN KEY ([WebhookId]) REFERENCES [Webhooks] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [WorkflowExecutionLogs] (
    [Id] int NOT NULL IDENTITY,
    [WorkflowRuleId] int NOT NULL,
    [Status] nvarchar(50) NOT NULL,
    [EntityId] int NULL,
    [EntityType] nvarchar(50) NULL,
    [StartedAt] datetime2 NOT NULL,
    [ScheduledExecutionTime] datetime2 NULL,
    [CompletedAt] datetime2 NULL,
    [InputData] nvarchar(max) NULL,
    [OutputData] nvarchar(max) NULL,
    [ErrorMessage] nvarchar(max) NULL,
    [RetryAttempt] int NOT NULL,
    CONSTRAINT [PK_WorkflowExecutionLogs] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_WorkflowExecutionLogs_WorkflowRules_WorkflowRuleId] FOREIGN KEY ([WorkflowRuleId]) REFERENCES [WorkflowRules] ([Id]) ON DELETE CASCADE
);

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
    [Latitude] decimal(18,10) NULL,
    [Longitude] decimal(18,10) NULL,
    [SortOrder] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_ContactAddresses] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ContactAddresses_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]) ON DELETE CASCADE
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

CREATE TABLE [Opportunities] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(200) NOT NULL,
    [Amount] decimal(18,2) NOT NULL,
    [Stage] nvarchar(50) NOT NULL,
    [Probability] float NOT NULL,
    [ExpectedCloseDate] datetime2 NOT NULL,
    [ActualCloseDate] datetime2 NULL,
    [WonDate] datetime2 NULL,
    [LostDate] datetime2 NULL,
    [WinReason] nvarchar(100) NULL,
    [LostReason] nvarchar(100) NULL,
    [WinLossNotes] nvarchar(500) NULL,
    [LastStageChangeDate] datetime2 NULL,
    [DaysInCurrentStage] int NOT NULL,
    [TotalDaysToClose] int NOT NULL,
    [DealScore] int NOT NULL,
    [DealHealth] nvarchar(20) NULL,
    [RiskFactors] nvarchar(500) NULL,
    [NextAction] nvarchar(500) NULL,
    [NextActionDate] datetime2 NULL,
    [NextActionOwner] nvarchar(200) NULL,
    [Competitors] nvarchar(1000) NULL,
    [PrimaryCompetitor] nvarchar(200) NULL,
    [CompetitivePosition] nvarchar(50) NULL,
    [WeightedValue] decimal(18,2) NOT NULL,
    [RecurringValue] decimal(18,2) NULL,
    [Currency] nvarchar(20) NULL,
    [ForecastCategory] nvarchar(50) NULL,
    [ContactId] int NULL,
    [CompanyId] int NULL,
    [Owner] nvarchar(200) NULL,
    [OwnerId] int NULL,
    [Source] nvarchar(100) NULL,
    [Type] nvarchar(100) NULL,
    [Description] nvarchar(2000) NULL,
    [Tags] nvarchar(1000) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NULL,
    CONSTRAINT [PK_Opportunities] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Opportunities_Companies_CompanyId] FOREIGN KEY ([CompanyId]) REFERENCES [Companies] ([Id]),
    CONSTRAINT [FK_Opportunities_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id])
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

CREATE TABLE [SentEmails] (
    [Id] int NOT NULL IDENTITY,
    [To] nvarchar(max) NOT NULL,
    [Cc] nvarchar(max) NULL,
    [Bcc] nvarchar(max) NULL,
    [Subject] nvarchar(500) NOT NULL,
    [Body] nvarchar(max) NOT NULL,
    [ContactId] int NULL,
    [TemplateId] int NULL,
    [SentByUserId] int NOT NULL,
    [SentAt] datetime2 NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [Status] nvarchar(50) NOT NULL,
    [ErrorMessage] nvarchar(1000) NULL,
    [IsScheduled] bit NOT NULL,
    [ScheduledFor] datetime2 NULL,
    [ScheduleSent] bit NOT NULL,
    [RequestReadReceipt] bit NOT NULL,
    [ReadReceiptReceived] bit NOT NULL,
    [ReadReceiptAt] datetime2 NULL,
    [HasAttachments] bit NOT NULL,
    [AttachmentsJson] nvarchar(2000) NULL,
    CONSTRAINT [PK_SentEmails] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_SentEmails_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]) ON DELETE SET NULL,
    CONSTRAINT [FK_SentEmails_EmailTemplates_TemplateId] FOREIGN KEY ([TemplateId]) REFERENCES [EmailTemplates] ([Id]) ON DELETE SET NULL
);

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
    [ResolvedAt] datetime2 NULL,
    [ClosedAt] datetime2 NULL,
    CONSTRAINT [PK_Tickets] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Tickets_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]),
    CONSTRAINT [FK_Tickets_Users_AssignedToUserId] FOREIGN KEY ([AssignedToUserId]) REFERENCES [Users] ([Id])
);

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
    [SentCount] int NOT NULL,
    [DeliveredCount] int NOT NULL,
    [OpenCount] int NOT NULL,
    [ClickCount] int NOT NULL,
    CONSTRAINT [PK_CampaignSteps] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_CampaignSteps_MarketingCampaigns_CampaignId] FOREIGN KEY ([CampaignId]) REFERENCES [MarketingCampaigns] ([Id]) ON DELETE CASCADE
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

CREATE TABLE [Activities] (
    [Id] int NOT NULL IDENTITY,
    [Subject] nvarchar(200) NOT NULL,
    [Type] nvarchar(max) NOT NULL,
    [Category] nvarchar(50) NULL,
    [StartTime] datetime2 NOT NULL,
    [EndTime] datetime2 NOT NULL,
    [IsAllDay] bit NOT NULL,
    [IsCompleted] bit NOT NULL,
    [CompletedAt] datetime2 NULL,
    [Result] nvarchar(50) NULL,
    [Outcome] nvarchar(500) NULL,
    [IsRecurring] bit NOT NULL,
    [RecurrencePattern] nvarchar(20) NULL,
    [RecurrenceInterval] int NOT NULL,
    [RecurrenceEndDate] datetime2 NULL,
    [RecurrenceCount] int NULL,
    [RecurrenceDays] nvarchar(50) NULL,
    [SeriesId] int NULL,
    [HasReminder] bit NOT NULL,
    [ReminderMinutesBefore] int NOT NULL,
    [ReminderSent] bit NOT NULL,
    [ContactId] int NULL,
    [CompanyId] int NULL,
    [OpportunityId] int NULL,
    [Priority] nvarchar(20) NULL,
    [IsPrivate] bit NOT NULL,
    [Location] nvarchar(500) NULL,
    [Notes] nvarchar(max) NULL,
    [MeetingLink] nvarchar(500) NULL,
    [Attendees] nvarchar(1000) NULL,
    [OwnerId] int NULL,
    [Color] nvarchar(20) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NULL,
    CONSTRAINT [PK_Activities] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Activities_Activities_SeriesId] FOREIGN KEY ([SeriesId]) REFERENCES [Activities] ([Id]),
    CONSTRAINT [FK_Activities_Companies_CompanyId] FOREIGN KEY ([CompanyId]) REFERENCES [Companies] ([Id]),
    CONSTRAINT [FK_Activities_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]),
    CONSTRAINT [FK_Activities_Opportunities_OpportunityId] FOREIGN KEY ([OpportunityId]) REFERENCES [Opportunities] ([Id])
);

CREATE TABLE [Documents] (
    [Id] int NOT NULL IDENTITY,
    [FileName] nvarchar(max) NOT NULL,
    [StoredFileName] nvarchar(max) NOT NULL,
    [ContentType] nvarchar(max) NOT NULL,
    [FileSize] bigint NOT NULL,
    [UploadedAt] datetime2 NOT NULL,
    [UploadedByUserId] int NULL,
    [Description] nvarchar(max) NULL,
    [Category] nvarchar(max) NULL,
    [Tags] nvarchar(max) NULL,
    [Version] int NOT NULL,
    [ParentDocumentId] int NULL,
    [IsPublic] bit NOT NULL,
    [ExpiresAt] datetime2 NULL,
    [LastAccessedAt] datetime2 NULL,
    [AccessCount] int NOT NULL,
    [ContactId] int NULL,
    [CompanyId] int NULL,
    [GroupId] int NULL,
    [OpportunityId] int NULL,
    CONSTRAINT [PK_Documents] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Documents_Companies_CompanyId] FOREIGN KEY ([CompanyId]) REFERENCES [Companies] ([Id]),
    CONSTRAINT [FK_Documents_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]),
    CONSTRAINT [FK_Documents_Documents_ParentDocumentId] FOREIGN KEY ([ParentDocumentId]) REFERENCES [Documents] ([Id]),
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

CREATE TABLE [Quotes] (
    [Id] int NOT NULL IDENTITY,
    [Subject] nvarchar(200) NOT NULL,
    [QuoteNumber] nvarchar(50) NOT NULL,
    [Status] nvarchar(20) NOT NULL,
    [PublicToken] uniqueidentifier NOT NULL,
    [ContactId] int NULL,
    [CompanyId] int NULL,
    [OpportunityId] int NULL,
    [QuoteTemplateId] int NULL,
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
    CONSTRAINT [FK_Quotes_Opportunities_OpportunityId] FOREIGN KEY ([OpportunityId]) REFERENCES [Opportunities] ([Id]),
    CONSTRAINT [FK_Quotes_QuoteTemplates_QuoteTemplateId] FOREIGN KEY ([QuoteTemplateId]) REFERENCES [QuoteTemplates] ([Id])
);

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

CREATE TABLE [EmailTrackings] (
    [SentEmailId] int NOT NULL,
    [OpenCount] int NOT NULL,
    [FirstOpenedAt] datetime2 NULL,
    [LastOpenedAt] datetime2 NULL,
    [ClickCount] int NOT NULL,
    [ClickedLinks] nvarchar(max) NULL,
    CONSTRAINT [PK_EmailTrackings] PRIMARY KEY ([SentEmailId]),
    CONSTRAINT [FK_EmailTrackings_SentEmails_SentEmailId] FOREIGN KEY ([SentEmailId]) REFERENCES [SentEmails] ([Id]) ON DELETE CASCADE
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
    [CurrentStepId] int NULL,
    [NextStepScheduledAt] datetime2 NULL,
    CONSTRAINT [PK_CampaignRecipients] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_CampaignRecipients_CampaignSteps_CurrentStepId] FOREIGN KEY ([CurrentStepId]) REFERENCES [CampaignSteps] ([Id]),
    CONSTRAINT [FK_CampaignRecipients_MarketingCampaigns_CampaignId] FOREIGN KEY ([CampaignId]) REFERENCES [MarketingCampaigns] ([Id]) ON DELETE CASCADE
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

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Address', N'Address2', N'AnnualRevenue', N'City', N'CompanyType', N'Country', N'CreatedAt', N'Description', N'Email', N'EmployeeCount', N'Fax', N'FiscalYearEnd', N'Industry', N'LastModifiedAt', N'LogoUrl', N'NAICSCode', N'Name', N'ParentCompanyId', N'Phone', N'SICCode', N'State', N'StockExchange', N'TickerSymbol', N'Website', N'YearFounded', N'ZipCode') AND [object_id] = OBJECT_ID(N'[Companies]'))
    SET IDENTITY_INSERT [Companies] ON;
INSERT INTO [Companies] ([Id], [Address], [Address2], [AnnualRevenue], [City], [CompanyType], [Country], [CreatedAt], [Description], [Email], [EmployeeCount], [Fax], [FiscalYearEnd], [Industry], [LastModifiedAt], [LogoUrl], [NAICSCode], [Name], [ParentCompanyId], [Phone], [SICCode], [State], [StockExchange], [TickerSymbol], [Website], [YearFounded], [ZipCode])
VALUES (1, NULL, NULL, NULL, NULL, NULL, NULL, '2026-01-01T00:00:00.0000000', NULL, NULL, NULL, NULL, NULL, N'Technology', '2026-01-01T00:00:00.0000000', NULL, NULL, N'ByteSymphony', NULL, NULL, NULL, NULL, NULL, NULL, N'https://bytesymphony.co.in', NULL, NULL);
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Address', N'Address2', N'AnnualRevenue', N'City', N'CompanyType', N'Country', N'CreatedAt', N'Description', N'Email', N'EmployeeCount', N'Fax', N'FiscalYearEnd', N'Industry', N'LastModifiedAt', N'LogoUrl', N'NAICSCode', N'Name', N'ParentCompanyId', N'Phone', N'SICCode', N'State', N'StockExchange', N'TickerSymbol', N'Website', N'YearFounded', N'ZipCode') AND [object_id] = OBJECT_ID(N'[Companies]'))
    SET IDENTITY_INSERT [Companies] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Category', N'CreatedAt', N'Description', N'DynamicQuery', N'IsDynamic', N'Name', N'ParentGroupId', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[Groups]'))
    SET IDENTITY_INSERT [Groups] ON;
INSERT INTO [Groups] ([Id], [Category], [CreatedAt], [Description], [DynamicQuery], [IsDynamic], [Name], [ParentGroupId], [UpdatedAt])
VALUES (1, NULL, '2026-01-01T00:00:00.0000000', N'High value clients', NULL, CAST(0 AS bit), N'VIP Customers', NULL, NULL);
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Category', N'CreatedAt', N'Description', N'DynamicQuery', N'IsDynamic', N'Name', N'ParentGroupId', N'UpdatedAt') AND [object_id] = OBJECT_ID(N'[Groups]'))
    SET IDENTITY_INSERT [Groups] OFF;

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

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'AvatarUrl', N'CreatedAt', N'CreatedBy', N'Email', N'EmailVerified', N'FirstName', N'FullName', N'IsActive', N'JobTitle', N'LastLoginAt', N'LastName', N'PasswordHash', N'Phone', N'TwoFactorEnabled', N'TwoFactorRecoveryCodes', N'TwoFactorSecret') AND [object_id] = OBJECT_ID(N'[TenantUsers]'))
    SET IDENTITY_INSERT [TenantUsers] ON;
INSERT INTO [TenantUsers] ([Id], [AvatarUrl], [CreatedAt], [CreatedBy], [Email], [EmailVerified], [FirstName], [FullName], [IsActive], [JobTitle], [LastLoginAt], [LastName], [PasswordHash], [Phone], [TwoFactorEnabled], [TwoFactorRecoveryCodes], [TwoFactorSecret])
VALUES (1, NULL, '2026-01-01T00:00:00.0000000', NULL, N'admin@demo.com', CAST(1 AS bit), N'Demo', N'Demo Admin', CAST(1 AS bit), NULL, NULL, N'Admin', N'$2a$11$rBNPU0G4vPCn7e2RP9vy0OoEFq9X6p5Yb5U3HYvWkPr4D7o6eYZOa', NULL, CAST(0 AS bit), NULL, NULL);
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'AvatarUrl', N'CreatedAt', N'CreatedBy', N'Email', N'EmailVerified', N'FirstName', N'FullName', N'IsActive', N'JobTitle', N'LastLoginAt', N'LastName', N'PasswordHash', N'Phone', N'TwoFactorEnabled', N'TwoFactorRecoveryCodes', N'TwoFactorSecret') AND [object_id] = OBJECT_ID(N'[TenantUsers]'))
    SET IDENTITY_INSERT [TenantUsers] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Email', N'FullName', N'IsActive', N'LastLogin', N'Role', N'Username') AND [object_id] = OBJECT_ID(N'[Users]'))
    SET IDENTITY_INSERT [Users] ON;
INSERT INTO [Users] ([Id], [CreatedAt], [Email], [FullName], [IsActive], [LastLogin], [Role], [Username])
VALUES (1, '2026-01-01T00:00:00.0000000', N'admin@nexus-crm.io', N'System Administrator', CAST(1 AS bit), NULL, N'Admin', N'admin'),
(2, '2026-01-01T00:00:00.0000000', N'sameer.mj@gmail.com', N'Sameer MJ', CAST(1 AS bit), NULL, N'Manager', N'sameer'),
(3, '2026-01-05T00:00:00.0000000', N'john.s@nexus-crm.io', N'John Sales', CAST(1 AS bit), NULL, N'User', N'sales1');
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CreatedAt', N'Email', N'FullName', N'IsActive', N'LastLogin', N'Role', N'Username') AND [object_id] = OBJECT_ID(N'[Users]'))
    SET IDENTITY_INSERT [Users] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Address1', N'Address2', N'City', N'CompanyId', N'ContactSource', N'Country', N'CreatedAt', N'Department', N'Email', N'Fax', N'FirstName', N'JobTitle', N'LastModifiedAt', N'LastName', N'LastResult', N'LeadScore', N'LeadSource', N'MobilePhone', N'Notes', N'OwnerId', N'Phone', N'PhoneExtension', N'PhotoUrl', N'PreferredContactMethod', N'ReferredBy', N'ReferredById', N'Salutation', N'State', N'Status', N'Website', N'Zip') AND [object_id] = OBJECT_ID(N'[Contacts]'))
    SET IDENTITY_INSERT [Contacts] ON;
INSERT INTO [Contacts] ([Id], [Address1], [Address2], [City], [CompanyId], [ContactSource], [Country], [CreatedAt], [Department], [Email], [Fax], [FirstName], [JobTitle], [LastModifiedAt], [LastName], [LastResult], [LeadScore], [LeadSource], [MobilePhone], [Notes], [OwnerId], [Phone], [PhoneExtension], [PhotoUrl], [PreferredContactMethod], [ReferredBy], [ReferredById], [Salutation], [State], [Status], [Website], [Zip])
VALUES (1, NULL, NULL, NULL, 1, NULL, NULL, '2026-01-01T00:00:00.0000000', NULL, N'sameer.mj@gmail.com', NULL, N'Sameer', N'CEO', '2026-01-01T00:00:00.0000000', N'MJ', NULL, 0, N'Direct', NULL, NULL, NULL, N'1234567890', NULL, NULL, NULL, NULL, NULL, NULL, NULL, N'Active', NULL, NULL);
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Address1', N'Address2', N'City', N'CompanyId', N'ContactSource', N'Country', N'CreatedAt', N'Department', N'Email', N'Fax', N'FirstName', N'JobTitle', N'LastModifiedAt', N'LastName', N'LastResult', N'LeadScore', N'LeadSource', N'MobilePhone', N'Notes', N'OwnerId', N'Phone', N'PhoneExtension', N'PhotoUrl', N'PreferredContactMethod', N'ReferredBy', N'ReferredById', N'Salutation', N'State', N'Status', N'Website', N'Zip') AND [object_id] = OBJECT_ID(N'[Contacts]'))
    SET IDENTITY_INSERT [Contacts] OFF;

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

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Attendees', N'Category', N'Color', N'CompanyId', N'CompletedAt', N'ContactId', N'CreatedAt', N'EndTime', N'HasReminder', N'IsAllDay', N'IsCompleted', N'IsPrivate', N'IsRecurring', N'LastModifiedAt', N'Location', N'MeetingLink', N'Notes', N'OpportunityId', N'Outcome', N'OwnerId', N'Priority', N'RecurrenceCount', N'RecurrenceDays', N'RecurrenceEndDate', N'RecurrenceInterval', N'RecurrencePattern', N'ReminderMinutesBefore', N'ReminderSent', N'Result', N'SeriesId', N'StartTime', N'Subject', N'Type') AND [object_id] = OBJECT_ID(N'[Activities]'))
    SET IDENTITY_INSERT [Activities] ON;
INSERT INTO [Activities] ([Id], [Attendees], [Category], [Color], [CompanyId], [CompletedAt], [ContactId], [CreatedAt], [EndTime], [HasReminder], [IsAllDay], [IsCompleted], [IsPrivate], [IsRecurring], [LastModifiedAt], [Location], [MeetingLink], [Notes], [OpportunityId], [Outcome], [OwnerId], [Priority], [RecurrenceCount], [RecurrenceDays], [RecurrenceEndDate], [RecurrenceInterval], [RecurrencePattern], [ReminderMinutesBefore], [ReminderSent], [Result], [SeriesId], [StartTime], [Subject], [Type])
VALUES (1, NULL, NULL, NULL, NULL, NULL, 1, '2026-01-01T00:00:00.0000000', '2026-01-15T10:30:00.0000000', CAST(0 AS bit), CAST(0 AS bit), CAST(0 AS bit), CAST(0 AS bit), CAST(0 AS bit), NULL, NULL, NULL, NULL, NULL, NULL, NULL, N'High', NULL, NULL, NULL, 1, NULL, 15, CAST(0 AS bit), NULL, NULL, '2026-01-15T10:00:00.0000000', N'Introductory Call', N'Call');
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'Attendees', N'Category', N'Color', N'CompanyId', N'CompletedAt', N'ContactId', N'CreatedAt', N'EndTime', N'HasReminder', N'IsAllDay', N'IsCompleted', N'IsPrivate', N'IsRecurring', N'LastModifiedAt', N'Location', N'MeetingLink', N'Notes', N'OpportunityId', N'Outcome', N'OwnerId', N'Priority', N'RecurrenceCount', N'RecurrenceDays', N'RecurrenceEndDate', N'RecurrenceInterval', N'RecurrencePattern', N'ReminderMinutesBefore', N'ReminderSent', N'Result', N'SeriesId', N'StartTime', N'Subject', N'Type') AND [object_id] = OBJECT_ID(N'[Activities]'))
    SET IDENTITY_INSERT [Activities] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CompanyId', N'ContactId', N'Date', N'Details', N'DurationMinutes', N'OpportunityId', N'Regarding', N'Result', N'Type') AND [object_id] = OBJECT_ID(N'[HistoryItems]'))
    SET IDENTITY_INSERT [HistoryItems] ON;
INSERT INTO [HistoryItems] ([Id], [CompanyId], [ContactId], [Date], [Details], [DurationMinutes], [OpportunityId], [Regarding], [Result], [Type])
VALUES (1, NULL, 1, '2026-01-02T14:00:00.0000000', NULL, 5, NULL, N'Follow-up on inquiry', N'Left Message', N'Call'),
(2, NULL, 1, '2026-01-05T10:00:00.0000000', N'Discussed needs for 100 users.', 0, NULL, N'Client requirements gathering', N'Completed', N'Note'),
(3, NULL, 1, '2026-01-08T09:30:00.0000000', NULL, 0, NULL, N'Proposal Document', N'Sent', N'EmailSent');
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'CompanyId', N'ContactId', N'Date', N'Details', N'DurationMinutes', N'OpportunityId', N'Regarding', N'Result', N'Type') AND [object_id] = OBJECT_ID(N'[HistoryItems]'))
    SET IDENTITY_INSERT [HistoryItems] OFF;

IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'ActualCloseDate', N'Amount', N'CompanyId', N'CompetitivePosition', N'Competitors', N'ContactId', N'CreatedAt', N'Currency', N'DaysInCurrentStage', N'DealHealth', N'DealScore', N'Description', N'ExpectedCloseDate', N'ForecastCategory', N'LastModifiedAt', N'LastStageChangeDate', N'LostDate', N'LostReason', N'Name', N'NextAction', N'NextActionDate', N'NextActionOwner', N'Owner', N'OwnerId', N'PrimaryCompetitor', N'Probability', N'RecurringValue', N'RiskFactors', N'Source', N'Stage', N'Tags', N'TotalDaysToClose', N'Type', N'WeightedValue', N'WinLossNotes', N'WinReason', N'WonDate') AND [object_id] = OBJECT_ID(N'[Opportunities]'))
    SET IDENTITY_INSERT [Opportunities] ON;
INSERT INTO [Opportunities] ([Id], [ActualCloseDate], [Amount], [CompanyId], [CompetitivePosition], [Competitors], [ContactId], [CreatedAt], [Currency], [DaysInCurrentStage], [DealHealth], [DealScore], [Description], [ExpectedCloseDate], [ForecastCategory], [LastModifiedAt], [LastStageChangeDate], [LostDate], [LostReason], [Name], [NextAction], [NextActionDate], [NextActionOwner], [Owner], [OwnerId], [PrimaryCompetitor], [Probability], [RecurringValue], [RiskFactors], [Source], [Stage], [Tags], [TotalDaysToClose], [Type], [WeightedValue], [WinLossNotes], [WinReason], [WonDate])
VALUES (1, NULL, 50000.0, NULL, NULL, NULL, 1, '2026-01-01T00:00:00.0000000', N'USD', 0, N'Healthy', 75, N'Full CRM suite for 100 users', '2026-03-31T00:00:00.0000000', N'Commit', '2026-01-01T00:00:00.0000000', NULL, NULL, NULL, N'Enterprise CRM implementation', N'Send proposal document', '2026-01-20T00:00:00.0000000', NULL, NULL, NULL, NULL, 75.0E0, NULL, NULL, N'Referral', N'Proposal', NULL, 0, N'New Business', 37500.0, NULL, NULL, NULL);
IF EXISTS (SELECT * FROM [sys].[identity_columns] WHERE [name] IN (N'Id', N'ActualCloseDate', N'Amount', N'CompanyId', N'CompetitivePosition', N'Competitors', N'ContactId', N'CreatedAt', N'Currency', N'DaysInCurrentStage', N'DealHealth', N'DealScore', N'Description', N'ExpectedCloseDate', N'ForecastCategory', N'LastModifiedAt', N'LastStageChangeDate', N'LostDate', N'LostReason', N'Name', N'NextAction', N'NextActionDate', N'NextActionOwner', N'Owner', N'OwnerId', N'PrimaryCompetitor', N'Probability', N'RecurringValue', N'RiskFactors', N'Source', N'Stage', N'Tags', N'TotalDaysToClose', N'Type', N'WeightedValue', N'WinLossNotes', N'WinReason', N'WonDate') AND [object_id] = OBJECT_ID(N'[Opportunities]'))
    SET IDENTITY_INSERT [Opportunities] OFF;

CREATE INDEX [IX_Activities_CompanyId] ON [Activities] ([CompanyId]);

CREATE INDEX [IX_Activities_ContactId] ON [Activities] ([ContactId]);

CREATE INDEX [IX_Activities_OpportunityId] ON [Activities] ([OpportunityId]);

CREATE INDEX [IX_Activities_SeriesId] ON [Activities] ([SeriesId]);

CREATE INDEX [IX_AppCustomFieldValues_CustomFieldId] ON [AppCustomFieldValues] ([CustomFieldId]);

CREATE INDEX [IX_Articles_AuthorId] ON [Articles] ([AuthorId]);

CREATE INDEX [IX_CampaignRecipients_CampaignId] ON [CampaignRecipients] ([CampaignId]);

CREATE INDEX [IX_CampaignRecipients_CurrentStepId] ON [CampaignRecipients] ([CurrentStepId]);

CREATE INDEX [IX_CampaignSteps_CampaignId] ON [CampaignSteps] ([CampaignId]);

CREATE INDEX [IX_Companies_ParentCompanyId] ON [Companies] ([ParentCompanyId]);

CREATE INDEX [IX_ContactAddresses_ContactId] ON [ContactAddresses] ([ContactId]);

CREATE INDEX [IX_ContactCustomFields_ContactId] ON [ContactCustomFields] ([ContactId]);

CREATE INDEX [IX_ContactEmails_ContactId] ON [ContactEmails] ([ContactId]);

CREATE INDEX [IX_ContactGroups_GroupsId] ON [ContactGroups] ([GroupsId]);

CREATE UNIQUE INDEX [IX_ContactPersonalInfos_ContactId] ON [ContactPersonalInfos] ([ContactId]);

CREATE INDEX [IX_ContactRelationships_ContactId] ON [ContactRelationships] ([ContactId]);

CREATE INDEX [IX_ContactRelationships_RelatedContactId] ON [ContactRelationships] ([RelatedContactId]);

CREATE INDEX [IX_ContactReminders_ContactId] ON [ContactReminders] ([ContactId]);

CREATE INDEX [IX_Contacts_CompanyId] ON [Contacts] ([CompanyId]);

CREATE UNIQUE INDEX [IX_ContactWebInfos_ContactId] ON [ContactWebInfos] ([ContactId]);

CREATE INDEX [IX_ContactWebLinks_ContactWebInfoId] ON [ContactWebLinks] ([ContactWebInfoId]);

CREATE INDEX [IX_CustomFieldValues_CustomFieldDefinitionId] ON [CustomFieldValues] ([CustomFieldDefinitionId]);

CREATE INDEX [IX_Documents_CompanyId] ON [Documents] ([CompanyId]);

CREATE INDEX [IX_Documents_ContactId] ON [Documents] ([ContactId]);

CREATE INDEX [IX_Documents_GroupId] ON [Documents] ([GroupId]);

CREATE INDEX [IX_Documents_OpportunityId] ON [Documents] ([OpportunityId]);

CREATE INDEX [IX_Documents_ParentDocumentId] ON [Documents] ([ParentDocumentId]);

CREATE INDEX [IX_EmailAttachments_SentEmailId] ON [EmailAttachments] ([SentEmailId]);

CREATE INDEX [IX_Groups_ParentGroupId] ON [Groups] ([ParentGroupId]);

CREATE INDEX [IX_HistoryItems_CompanyId] ON [HistoryItems] ([CompanyId]);

CREATE INDEX [IX_HistoryItems_ContactId] ON [HistoryItems] ([ContactId]);

CREATE INDEX [IX_HistoryItems_OpportunityId] ON [HistoryItems] ([OpportunityId]);

CREATE INDEX [IX_LandingPages_WebFormId] ON [LandingPages] ([WebFormId]);

CREATE INDEX [IX_LandingPageSubmissions_ContactId] ON [LandingPageSubmissions] ([ContactId]);

CREATE INDEX [IX_LandingPageSubmissions_LandingPageId] ON [LandingPageSubmissions] ([LandingPageId]);

CREATE INDEX [IX_MarketingCampaigns_MarketingListId] ON [MarketingCampaigns] ([MarketingListId]);

CREATE INDEX [IX_MarketingListMembers_ContactId] ON [MarketingListMembers] ([ContactId]);

CREATE INDEX [IX_MarketingListMembers_MarketingListId] ON [MarketingListMembers] ([MarketingListId]);

CREATE INDEX [IX_Opportunities_CompanyId] ON [Opportunities] ([CompanyId]);

CREATE INDEX [IX_Opportunities_ContactId] ON [Opportunities] ([ContactId]);

CREATE INDEX [IX_OpportunityProducts_OpportunityId] ON [OpportunityProducts] ([OpportunityId]);

CREATE UNIQUE INDEX [IX_Permissions_Code] ON [Permissions] ([Code]);

CREATE INDEX [IX_QuoteLineItems_ProductId] ON [QuoteLineItems] ([ProductId]);

CREATE INDEX [IX_QuoteLineItems_QuoteId] ON [QuoteLineItems] ([QuoteId]);

CREATE INDEX [IX_Quotes_CompanyId] ON [Quotes] ([CompanyId]);

CREATE INDEX [IX_Quotes_ContactId] ON [Quotes] ([ContactId]);

CREATE INDEX [IX_Quotes_OpportunityId] ON [Quotes] ([OpportunityId]);

CREATE INDEX [IX_Quotes_QuoteTemplateId] ON [Quotes] ([QuoteTemplateId]);

CREATE INDEX [IX_RefreshTokens_UserId] ON [RefreshTokens] ([UserId]);

CREATE INDEX [IX_ReportExecutionLogs_SavedReportId] ON [ReportExecutionLogs] ([SavedReportId]);

CREATE INDEX [IX_RolePermissions_PermissionId] ON [RolePermissions] ([PermissionId]);

CREATE INDEX [IX_Roles_Name] ON [Roles] ([Name]);

CREATE INDEX [IX_SalesQuotas_UserId] ON [SalesQuotas] ([UserId]);

CREATE INDEX [IX_SavedSearches_UserId] ON [SavedSearches] ([UserId]);

CREATE INDEX [IX_ScheduledReports_SavedReportId] ON [ScheduledReports] ([SavedReportId]);

CREATE INDEX [IX_SecondaryContacts_PrimaryContactId] ON [SecondaryContacts] ([PrimaryContactId]);

CREATE INDEX [IX_SentEmails_ContactId] ON [SentEmails] ([ContactId]);

CREATE INDEX [IX_SentEmails_TemplateId] ON [SentEmails] ([TemplateId]);

CREATE INDEX [IX_StageHistories_ChangedById] ON [StageHistories] ([ChangedById]);

CREATE INDEX [IX_StageHistories_OpportunityId] ON [StageHistories] ([OpportunityId]);

CREATE UNIQUE INDEX [IX_TenantUsers_Email] ON [TenantUsers] ([Email]);

CREATE INDEX [IX_TicketComments_TicketId] ON [TicketComments] ([TicketId]);

CREATE INDEX [IX_TicketComments_UserId] ON [TicketComments] ([UserId]);

CREATE INDEX [IX_Tickets_AssignedToUserId] ON [Tickets] ([AssignedToUserId]);

CREATE INDEX [IX_Tickets_ContactId] ON [Tickets] ([ContactId]);

CREATE INDEX [IX_UserRoles_RoleId] ON [UserRoles] ([RoleId]);

CREATE INDEX [IX_WebForms_MarketingListId] ON [WebForms] ([MarketingListId]);

CREATE INDEX [IX_WebhookLogs_WebhookId] ON [WebhookLogs] ([WebhookId]);

CREATE INDEX [IX_WorkflowExecutionLogs_WorkflowRuleId] ON [WorkflowExecutionLogs] ([WorkflowRuleId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260204124807_InitialCreate', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [TenantIntegrationSettings] (
    [Id] int NOT NULL IDENTITY,
    [Service] nvarchar(50) NOT NULL,
    [ClientId] nvarchar(255) NULL,
    [ClientSecret] nvarchar(4000) NULL,
    [TenantId] nvarchar(255) NULL,
    [EnableContactSync] bit NOT NULL,
    [EnableEmailSync] bit NOT NULL,
    [EnableCalendarSync] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_TenantIntegrationSettings] PRIMARY KEY ([Id])
);

CREATE TABLE [UserIntegrations] (
    [Id] int NOT NULL IDENTITY,
    [UserId] int NOT NULL,
    [Provider] nvarchar(50) NOT NULL,
    [ExternalUserId] nvarchar(255) NULL,
    [Email] nvarchar(255) NULL,
    [AccessToken] nvarchar(max) NULL,
    [RefreshToken] nvarchar(max) NULL,
    [TokenExpiresAt] datetime2 NOT NULL,
    [SyncContacts] bit NOT NULL,
    [SyncCalendar] bit NOT NULL,
    [SyncEmails] bit NOT NULL,
    [ContactFolderId] nvarchar(255) NULL,
    [DeltaTokenContacts] nvarchar(max) NULL,
    [LastSyncAt] datetime2 NULL,
    [IsEnabled] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_UserIntegrations] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_UserIntegrations_TenantUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [TenantUsers] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_UserIntegrations_UserId] ON [UserIntegrations] ([UserId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260204170740_O365_Integration', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [CalendarSyncMappings] (
    [Id] int NOT NULL IDENTITY,
    [ActivityId] int NOT NULL,
    [UserId] int NOT NULL,
    [O365EventId] nvarchar(max) NOT NULL,
    [ChangeKey] nvarchar(max) NULL,
    [LastSyncedAt] datetime2 NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_CalendarSyncMappings] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_CalendarSyncMappings_Activities_ActivityId] FOREIGN KEY ([ActivityId]) REFERENCES [Activities] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_CalendarSyncMappings_TenantUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [TenantUsers] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [ContactSyncMappings] (
    [Id] int NOT NULL IDENTITY,
    [ContactId] int NOT NULL,
    [UserId] int NOT NULL,
    [O365ContactId] nvarchar(max) NOT NULL,
    [ChangeKey] nvarchar(max) NULL,
    [LastSyncedAt] datetime2 NOT NULL,
    [SyncDirection] nvarchar(max) NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_ContactSyncMappings] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_ContactSyncMappings_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]) ON DELETE CASCADE,
    CONSTRAINT [FK_ContactSyncMappings_TenantUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [TenantUsers] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [WordTemplates] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(max) NOT NULL,
    [Description] nvarchar(max) NOT NULL,
    [TemplateFile] varbinary(max) NULL,
    [FilePath] nvarchar(max) NULL,
    [MergeFields] nvarchar(max) NOT NULL,
    [IsActive] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    [CreatedBy] int NOT NULL,
    CONSTRAINT [PK_WordTemplates] PRIMARY KEY ([Id])
);

CREATE INDEX [IX_CalendarSyncMappings_ActivityId] ON [CalendarSyncMappings] ([ActivityId]);

CREATE INDEX [IX_CalendarSyncMappings_UserId] ON [CalendarSyncMappings] ([UserId]);

CREATE INDEX [IX_ContactSyncMappings_ContactId] ON [ContactSyncMappings] ([ContactId]);

CREATE INDEX [IX_ContactSyncMappings_UserId] ON [ContactSyncMappings] ([UserId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260205145612_AddO365SyncTables', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
DECLARE @var nvarchar(max);
SELECT @var = QUOTENAME([d].[name])
FROM [sys].[default_constraints] [d]
INNER JOIN [sys].[columns] [c] ON [d].[parent_column_id] = [c].[column_id] AND [d].[parent_object_id] = [c].[object_id]
WHERE ([d].[parent_object_id] = OBJECT_ID(N'[Contacts]') AND [c].[name] = N'PhotoUrl');
IF @var IS NOT NULL EXEC(N'ALTER TABLE [Contacts] DROP CONSTRAINT ' + @var + ';');
ALTER TABLE [Contacts] ALTER COLUMN [PhotoUrl] nvarchar(max) NULL;

ALTER TABLE [CalendarSyncMappings] ADD [SyncDirection] nvarchar(max) NOT NULL DEFAULT N'';

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260205192416_AddSyncDirectionToCalendarMapping', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [SyncedEmails] (
    [Id] int NOT NULL IDENTITY,
    [O365MessageId] nvarchar(255) NOT NULL,
    [Subject] nvarchar(500) NOT NULL,
    [Body] nvarchar(max) NOT NULL,
    [SentAt] datetime2 NOT NULL,
    [FromAddress] nvarchar(255) NOT NULL,
    [ToAddresses] nvarchar(max) NOT NULL,
    [ContactId] int NULL,
    [UserId] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_SyncedEmails] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_SyncedEmails_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]),
    CONSTRAINT [FK_SyncedEmails_TenantUsers_UserId] FOREIGN KEY ([UserId]) REFERENCES [TenantUsers] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_SyncedEmails_ContactId] ON [SyncedEmails] ([ContactId]);

CREATE INDEX [IX_SyncedEmails_UserId] ON [SyncedEmails] ([UserId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260205202722_AddSyncedEmailsTable', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260206020958_AddSyncedEmailsTableV2', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260206115021_AddExtendedContactInfo', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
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

CREATE UNIQUE INDEX [IX_ContactPersonalInfos_ContactId] ON [ContactPersonalInfos] ([ContactId]);

CREATE UNIQUE INDEX [IX_ContactWebInfos_ContactId] ON [ContactWebInfos] ([ContactId]);

CREATE INDEX [IX_ContactWebLinks_ContactWebInfoId] ON [ContactWebLinks] ([ContactWebInfoId]);

CREATE INDEX [IX_ContactCustomFields_ContactId] ON [ContactCustomFields] ([ContactId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260206120955_AddExtendedContactInfoForce', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
CREATE TABLE [Invoices] (
    [Id] int NOT NULL IDENTITY,
    [InvoiceNumber] nvarchar(50) NOT NULL,
    [Amount] decimal(18,2) NOT NULL,
    [Status] nvarchar(20) NOT NULL,
    [IssueDate] datetime2 NOT NULL,
    [DueDate] datetime2 NOT NULL,
    [ContactId] int NULL,
    [CompanyId] int NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NULL,
    CONSTRAINT [PK_Invoices] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Invoices_Companies_CompanyId] FOREIGN KEY ([CompanyId]) REFERENCES [Companies] ([Id]),
    CONSTRAINT [FK_Invoices_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id])
);

CREATE TABLE [Payments] (
    [Id] int NOT NULL IDENTITY,
    [InvoiceId] int NOT NULL,
    [Amount] decimal(18,2) NOT NULL,
    [PaymentDate] datetime2 NOT NULL,
    [PaymentMethod] nvarchar(50) NOT NULL,
    [ReferenceNumber] nvarchar(100) NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Payments] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Payments_Invoices_InvoiceId] FOREIGN KEY ([InvoiceId]) REFERENCES [Invoices] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_Invoices_CompanyId] ON [Invoices] ([CompanyId]);

CREATE INDEX [IX_Invoices_ContactId] ON [Invoices] ([ContactId]);

CREATE INDEX [IX_Payments_InvoiceId] ON [Payments] ([InvoiceId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260214101154_AddInvoicing', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
IF OBJECT_ID('CustomTableRecords', 'U') IS NOT NULL DROP TABLE CustomTableRecords

IF OBJECT_ID('CustomTableFields', 'U') IS NOT NULL DROP TABLE CustomTableFields

IF OBJECT_ID('CustomEntities', 'U') IS NOT NULL DROP TABLE CustomEntities

CREATE TABLE [CustomEntities] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(100) NOT NULL,
    [DisplayName] nvarchar(100) NOT NULL,
    [Description] nvarchar(500) NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [CreatedBy] int NOT NULL,
    CONSTRAINT [PK_CustomEntities] PRIMARY KEY ([Id])
);

CREATE TABLE [CustomTableFields] (
    [Id] int NOT NULL IDENTITY,
    [CustomEntityId] int NOT NULL,
    [Name] nvarchar(100) NOT NULL,
    [DisplayName] nvarchar(100) NOT NULL,
    [DataType] nvarchar(max) NOT NULL,
    [IsRequired] bit NOT NULL,
    [DefaultValue] nvarchar(max) NOT NULL,
    [Options] nvarchar(max) NOT NULL,
    [DisplayOrder] int NOT NULL,
    CONSTRAINT [PK_CustomTableFields] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_CustomTableFields_CustomEntities_CustomEntityId] FOREIGN KEY ([CustomEntityId]) REFERENCES [CustomEntities] ([Id]) ON DELETE CASCADE
);

CREATE TABLE [CustomTableRecords] (
    [Id] int NOT NULL IDENTITY,
    [CustomEntityId] int NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [CreatedBy] int NOT NULL,
    [UpdatedAt] datetime2 NULL,
    [UpdatedBy] int NULL,
    [DataJson] nvarchar(max) NOT NULL,
    CONSTRAINT [PK_CustomTableRecords] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_CustomTableRecords_CustomEntities_CustomEntityId] FOREIGN KEY ([CustomEntityId]) REFERENCES [CustomEntities] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_CustomTableFields_CustomEntityId] ON [CustomTableFields] ([CustomEntityId]);

CREATE INDEX [IX_CustomTableRecords_CustomEntityId] ON [CustomTableRecords] ([CustomEntityId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260214141253_AddCustomTables', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [Quotes] ADD [SignatureData] nvarchar(max) NULL;

ALTER TABLE [Quotes] ADD [SignerIPAddress] nvarchar(50) NULL;

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260220073524_AddQuoteESignatureFields', N'10.0.1');

COMMIT;
GO

BEGIN TRANSACTION;
ALTER TABLE [Invoices] ADD [SubscriptionId] int NULL;

CREATE TABLE [Subscriptions] (
    [Id] int NOT NULL IDENTITY,
    [ContactId] int NULL,
    [CompanyId] int NULL,
    [ProductId] int NOT NULL,
    [Price] decimal(18,2) NOT NULL,
    [BillingFrequency] nvarchar(50) NOT NULL,
    [StartDate] datetime2 NOT NULL,
    [EndDate] datetime2 NULL,
    [NextBillingDate] datetime2 NOT NULL,
    [Status] nvarchar(20) NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [LastModifiedAt] datetime2 NULL,
    CONSTRAINT [PK_Subscriptions] PRIMARY KEY ([Id]),
    CONSTRAINT [FK_Subscriptions_Companies_CompanyId] FOREIGN KEY ([CompanyId]) REFERENCES [Companies] ([Id]),
    CONSTRAINT [FK_Subscriptions_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]),
    CONSTRAINT [FK_Subscriptions_Products_ProductId] FOREIGN KEY ([ProductId]) REFERENCES [Products] ([Id]) ON DELETE CASCADE
);

CREATE INDEX [IX_Invoices_SubscriptionId] ON [Invoices] ([SubscriptionId]);

CREATE INDEX [IX_Subscriptions_CompanyId] ON [Subscriptions] ([CompanyId]);

CREATE INDEX [IX_Subscriptions_ContactId] ON [Subscriptions] ([ContactId]);

CREATE INDEX [IX_Subscriptions_ProductId] ON [Subscriptions] ([ProductId]);

ALTER TABLE [Invoices] ADD CONSTRAINT [FK_Invoices_Subscriptions_SubscriptionId] FOREIGN KEY ([SubscriptionId]) REFERENCES [Subscriptions] ([Id]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260220095225_AddSubscriptions', N'10.0.1');

COMMIT;
GO


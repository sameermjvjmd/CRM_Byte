using Microsoft.EntityFrameworkCore;
using Scalar.AspNetCore;
using System;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using CRM.Api.Data;
using CRM.Api.Services;
using CRM.Api.Services.Email;
using CRM.Api.Services.Security;
using CRM.Api.Middleware;
using CRM.Api.Services.Import;
using CRM.Api.Services.DataQuality;
using CRM.Api.Services.Webhooks;
using AspNetCoreRateLimit;
using QuestPDF.Infrastructure;

// Configure QuestPDF license (Community is free)
QuestPDF.Settings.License = LicenseType.Community;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
    });

// Database Contexts
builder.Services.AddSingleton<IHttpContextAccessor, HttpContextAccessor>();
builder.Services.AddScoped<CRM.Api.Data.Interceptors.AuditInterceptor>();

builder.Services.AddDbContext<ApplicationDbContext>((sp, options) =>
{
    var tenantContext = sp.GetService<ITenantContext>();
    var interceptor = sp.GetService<CRM.Api.Data.Interceptors.AuditInterceptor>();
    var connectionString = tenantContext?.ConnectionString;

    if (string.IsNullOrEmpty(connectionString))
    {
        connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
    }

    options.UseSqlServer(connectionString)
           .AddInterceptors(interceptor);
});

builder.Services.AddDbContext<MasterDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("MasterConnection")));

// Tenant Services (Multi-tenant SaaS)
builder.Services.AddScoped<ITenantContext, TenantContext>();
builder.Services.AddScoped<ITenantService, TenantService>();
builder.Services.AddScoped<ITenantDbContextFactory, TenantDbContextFactory>();

// Auto-migration: On startup, migrate ALL tenant databases to the latest schema
builder.Services.AddSingleton<TenantMigrationService>();
builder.Services.AddHostedService(sp => sp.GetRequiredService<TenantMigrationService>());

// Auth Services
builder.Services.AddScoped<IJwtService, JwtService>();
// O365 Integration
builder.Services.AddScoped<CRM.Api.Services.Integrations.IO365Service, CRM.Api.Services.Integrations.O365Service>();
builder.Services.AddScoped<CRM.Api.Services.Integrations.IO365ContactsService, CRM.Api.Services.Integrations.O365ContactsService>();
builder.Services.AddScoped<CRM.Api.Services.Integrations.IO365CalendarService, CRM.Api.Services.Integrations.O365CalendarService>();
builder.Services.AddScoped<CRM.Api.Services.Integrations.IO365EmailService, CRM.Api.Services.Integrations.O365EmailService>();
builder.Services.AddScoped<CRM.Api.Services.Email.GraphEmailService>();
// Gmail Integration
builder.Services.AddScoped<CRM.Api.Services.Integrations.IGmailService, CRM.Api.Services.Integrations.GmailService>();
builder.Services.AddScoped<CRM.Api.Services.Email.GmailEmailService>();
// Google Calendar & Gmail Email Sync (mirrors O365CalendarService / O365EmailService)
builder.Services.AddScoped<CRM.Api.Services.Integrations.IGoogleCalendarService, CRM.Api.Services.Integrations.GoogleCalendarService>();
builder.Services.AddScoped<CRM.Api.Services.Integrations.IGoogleEmailSyncService, CRM.Api.Services.Integrations.GoogleEmailSyncService>();


// Existing Services
builder.Services.AddScoped<IAuthService, AuthService>();
// Data Quality
// Data Quality
builder.Services.AddScoped<IImportService, ImportService>();
builder.Services.AddScoped<IDuplicateService, DuplicateService>();

// Email Services
// Email Services
// Email Services
builder.Services.AddScoped<SmtpEmailService>();
builder.Services.AddScoped<IEmailService, CompositeEmailService>();
builder.Services.AddScoped<CRM.Api.Services.Documents.IWordTemplateService, CRM.Api.Services.Documents.WordTemplateService>();
builder.Services.AddScoped<CRM.Api.Services.Email.IEmailCompositionService, CRM.Api.Services.Email.EmailCompositionService>();

// Workflow Automation
builder.Services.AddScoped<WorkflowExecutionService>();
builder.Services.AddScoped<CRM.Api.Services.Marketing.ILeadScoringService, CRM.Api.Services.Marketing.LeadScoringService>();
builder.Services.AddScoped<CRM.Api.Services.Marketing.ICampaignExecutionService, CRM.Api.Services.Marketing.CampaignExecutionService>();
builder.Services.AddScoped<CRM.Api.Services.Marketing.IDynamicListService, CRM.Api.Services.Marketing.DynamicListService>();
builder.Services.AddScoped<CRM.Api.Services.Marketing.LeadAssignmentService>();
// builder.Services.AddHostedService<WorkflowBackgroundService>();

// Email Scheduler (Background Service for Scheduled Emails)
// builder.Services.AddHostedService<EmailSchedulerBackgroundService>();

// Deal Scoring (Background Service for Opportunity Health Scoring)
// builder.Services.AddHostedService<DealScoringBackgroundService>();
// builder.Services.AddHostedService<CRM.Api.Services.Accounting.RecurringBillingWorker>();

// Reporting Services
builder.Services.AddScoped<CRM.Api.Services.Reporting.IReportBuilderService, CRM.Api.Services.Reporting.ReportBuilderService>();
builder.Services.AddScoped<CRM.Api.Services.Reporting.IPdfExportService, CRM.Api.Services.Reporting.PdfExportService>();
builder.Services.AddScoped<CRM.Api.Services.Accounting.IInvoicePdfService, CRM.Api.Services.Accounting.InvoicePdfService>();
builder.Services.AddScoped<CRM.Api.Services.Reporting.IExcelExportService, CRM.Api.Services.Reporting.ExcelExportService>();
builder.Services.AddScoped<CRM.Api.Services.Accounting.IFinanceService, CRM.Api.Services.Accounting.FinanceService>();
builder.Services.AddScoped<CRM.Api.Services.Accounting.ISubscriptionService, CRM.Api.Services.Accounting.SubscriptionService>();
builder.Services.AddScoped<CRM.Api.Services.IInventoryService, CRM.Api.Services.InventoryService>();

// AI Services
var aiProvider = builder.Configuration["AIProvider:ActiveService"];
if (string.Equals(aiProvider, "OpenAI", StringComparison.OrdinalIgnoreCase))
{
    var apiKey = builder.Configuration["AIProvider:OpenAiApiKey"];
    var modelName = builder.Configuration["AIProvider:ModelName"] ?? "gpt-4o-mini";
    builder.Services.AddScoped<CRM.Api.Services.AI.IAiCopilotService>(sp => 
        new CRM.Api.Services.AI.OpenAiCopilotService(apiKey, modelName));
}
else if (string.Equals(aiProvider, "Gemini", StringComparison.OrdinalIgnoreCase))
{
    var apiKey = builder.Configuration["AIProvider:GeminiApiKey"];
    var modelName = builder.Configuration["AIProvider:ModelName"] ?? "gemini-1.5-flash";
    builder.Services.AddScoped<CRM.Api.Services.AI.IAiCopilotService>(sp => 
    {
        var httpClientFactory = sp.GetRequiredService<IHttpClientFactory>();
        return new CRM.Api.Services.AI.GeminiCopilotService(apiKey, modelName, httpClientFactory);
    });
    
    builder.Services.AddScoped<CRM.Api.Services.AI.IAiAnalyticsService>(sp => 
    {
        var httpClientFactory = sp.GetRequiredService<IHttpClientFactory>();
        return new CRM.Api.Services.AI.GeminiAnalyticsService(apiKey, modelName, httpClientFactory);
    });
}
else 
{
    // Default to Mock for development
    builder.Services.AddScoped<CRM.Api.Services.AI.IAiCopilotService, CRM.Api.Services.AI.MockAiCopilotService>();
}

// Security Services
builder.Services.AddSingleton<IEncryptionService, EncryptionService>();
builder.Services.AddScoped<ITwoFactorService, TwoFactorService>();
builder.Services.AddScoped<IAuditService, AuditService>();

// Search Services
builder.Services.AddScoped<CRM.Api.Services.Search.ISearchService, CRM.Api.Services.Search.SearchService>();

// Webhook Services (External Integrations)
builder.Services.AddScoped<IWebhookService, WebhookService>();
builder.Services.AddScoped<CRM.Api.Services.AI.IAIDealIntelligenceService, CRM.Api.Services.AI.AIDealIntelligenceService>();
builder.Services.AddScoped<CRM.Api.Services.GCC.IGCCComplianceService, CRM.Api.Services.GCC.GCCComplianceService>();
builder.Services.AddScoped<ICustomFieldService, CustomFieldService>();
builder.Services.AddScoped<ICurrencyService, CurrencyService>();
builder.Services.AddHttpClient(); // For webhook HTTP requests

// JWT Authentication
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = jwtSettings["SecretKey"] ?? "DefaultSecretKeyForDevelopmentOnly123!";



builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings["Issuer"] ?? "NexusCRM",
        ValidAudience = jwtSettings["Audience"] ?? "NexusCRM-Users",
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),
        ClockSkew = TimeSpan.Zero
    };
});

builder.Services.AddPermissionAuthorization();

// API Rate Limiting
builder.Services.AddMemoryCache();
builder.Services.Configure<IpRateLimitOptions>(options =>
{
    options.EnableEndpointRateLimiting = true;
    options.StackBlockedRequests = false;
    options.HttpStatusCode = 429;
    options.RealIpHeader = "X-Real-IP";
    options.GeneralRules = new List<RateLimitRule>
    {
        new RateLimitRule
        {
            Endpoint = "*",
            Period = "1m",
            Limit = 100 // 100 requests per minute
        },
        new RateLimitRule
        {
            Endpoint = "*",
            Period = "1h",
            Limit = 1000 // 1000 requests per hour
        }
    };
});
builder.Services.AddSingleton<IRateLimitConfiguration, RateLimitConfiguration>();
builder.Services.AddInMemoryRateLimiting();

// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

// Enable CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        builder =>
        {
            builder.AllowAnyOrigin()
                   .AllowAnyMethod()
                   .AllowAnyHeader();
        });
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    // Dev only middleware if any
}

app.UseCors("AllowAll");
app.UseStaticFiles();

// Tenant Resolution Middleware (before authentication)
app.UseTenantMiddleware();

// Rate Limiting Middleware
app.UseIpRateLimiting();

// Authentication & Authorization middleware
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

if (app.Environment.IsDevelopment() || true)
{
    app.MapOpenApi().AllowAnonymous();
    app.MapScalarApiReference(options => 
    {
        options
            .WithTitle("Nexus CRM API Reference")
            .WithTheme(ScalarTheme.Purple)
            .WithDefaultHttpClient(ScalarTarget.CSharp, ScalarClient.HttpClient);
    }).AllowAnonymous();
}

// Initialize Databases
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var logger = services.GetRequiredService<ILogger<Program>>();
    
    // Initialize default tenant database (existing)
    try
    {
        var context = services.GetRequiredService<ApplicationDbContext>();
        Console.WriteLine($"[DEBUG] Connection: {context.Database.GetDbConnection().ConnectionString}");
        
        // EMERGENCY FIX: Manually create Quotes tables if missing
        try {
            // 1. QuoteTemplates
            context.Database.ExecuteSqlRaw(@"
                IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='QuoteTemplates' AND xtype='U')
                BEGIN
                    CREATE TABLE [QuoteTemplates] (
                        [Id] int NOT NULL IDENTITY,
                        [Name] nvarchar(100) NOT NULL,
                        [CompanyName] nvarchar(200) NOT NULL DEFAULT 'Your Company Name',
                        [CompanyAddress] nvarchar(500) NOT NULL DEFAULT '123 Business Street',
                        [CompanyLogoUrl] nvarchar(max) NULL,
                        [PrimaryColor] nvarchar(20) NOT NULL DEFAULT '#4f46e5',
                        [SecondaryColor] nvarchar(20) NOT NULL DEFAULT '#64748b',
                        [TextColor] nvarchar(20) NULL DEFAULT '#0f172a',
                        [ShowSku] bit NOT NULL DEFAULT 1,
                        [ShowQuantity] bit NOT NULL DEFAULT 1,
                        [ShowDiscountColumn] bit NOT NULL DEFAULT 1,
                        [ShowTaxSummary] bit NOT NULL DEFAULT 1,
                        [ShowShipping] bit NOT NULL DEFAULT 1,
                        [ShowNotes] bit NOT NULL DEFAULT 1,
                        [DefaultTerms] nvarchar(max) NULL,
                        [DefaultFooter] nvarchar(max) NULL DEFAULT 'Thank you for your business!',
                        [IsDefault] bit NOT NULL,
                        [CreatedAt] datetime2 NOT NULL,
                        CONSTRAINT [PK_QuoteTemplates] PRIMARY KEY ([Id])
                    );
                END
            ");

            context.Database.ExecuteSqlRaw(@"
                IF EXISTS (SELECT * FROM sysobjects WHERE name='Contacts' AND xtype='U')
                BEGIN
                    IF EXISTS (SELECT * FROM syscolumns WHERE id=object_id('Contacts') AND name='PhotoUrl')
                    BEGIN
                        ALTER TABLE [Contacts] ALTER COLUMN [PhotoUrl] nvarchar(max) NULL
                    END
                END
            ");

            // 1.1 Fix QuoteTemplates Schema (Add missing columns if table exists but columns don't)
            context.Database.ExecuteSqlRaw(@"
                IF EXISTS (SELECT * FROM sysobjects WHERE name='QuoteTemplates' AND xtype='U')
                BEGIN
                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('QuoteTemplates') AND name = 'CompanyName')
                        ALTER TABLE [QuoteTemplates] ADD [CompanyName] nvarchar(200) NOT NULL DEFAULT 'Your Company Name' WITH VALUES;
                    
                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('QuoteTemplates') AND name = 'CompanyAddress')
                        ALTER TABLE [QuoteTemplates] ADD [CompanyAddress] nvarchar(500) NOT NULL DEFAULT '123 Business Street' WITH VALUES;

                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('QuoteTemplates') AND name = 'CompanyLogoUrl')
                        ALTER TABLE [QuoteTemplates] ADD [CompanyLogoUrl] nvarchar(max) NULL;

                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('QuoteTemplates') AND name = 'PrimaryColor')
                        ALTER TABLE [QuoteTemplates] ADD [PrimaryColor] nvarchar(20) NOT NULL DEFAULT '#4f46e5' WITH VALUES;

                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('QuoteTemplates') AND name = 'SecondaryColor')
                        ALTER TABLE [QuoteTemplates] ADD [SecondaryColor] nvarchar(20) NOT NULL DEFAULT '#64748b' WITH VALUES;

                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('QuoteTemplates') AND name = 'TextColor')
                        ALTER TABLE [QuoteTemplates] ADD [TextColor] nvarchar(20) NULL DEFAULT '#0f172a' WITH VALUES;

                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('QuoteTemplates') AND name = 'ShowSku')
                        ALTER TABLE [QuoteTemplates] ADD [ShowSku] bit NOT NULL DEFAULT 1 WITH VALUES;

                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('QuoteTemplates') AND name = 'ShowQuantity')
                        ALTER TABLE [QuoteTemplates] ADD [ShowQuantity] bit NOT NULL DEFAULT 1 WITH VALUES;

                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('QuoteTemplates') AND name = 'ShowDiscountColumn')
                        ALTER TABLE [QuoteTemplates] ADD [ShowDiscountColumn] bit NOT NULL DEFAULT 1 WITH VALUES;

                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('QuoteTemplates') AND name = 'ShowTaxSummary')
                        ALTER TABLE [QuoteTemplates] ADD [ShowTaxSummary] bit NOT NULL DEFAULT 1 WITH VALUES;

                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('QuoteTemplates') AND name = 'ShowShipping')
                        ALTER TABLE [QuoteTemplates] ADD [ShowShipping] bit NOT NULL DEFAULT 1 WITH VALUES;

                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('QuoteTemplates') AND name = 'ShowNotes')
                        ALTER TABLE [QuoteTemplates] ADD [ShowNotes] bit NOT NULL DEFAULT 1 WITH VALUES;

                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('QuoteTemplates') AND name = 'DefaultTerms')
                        ALTER TABLE [QuoteTemplates] ADD [DefaultTerms] nvarchar(max) NULL;

                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('QuoteTemplates') AND name = 'DefaultFooter')
                        ALTER TABLE [QuoteTemplates] ADD [DefaultFooter] nvarchar(max) NULL DEFAULT 'Thank you for your business!' WITH VALUES;
                END
            ");

            // 2. Quotes
            context.Database.ExecuteSqlRaw(@"
                IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Quotes' AND xtype='U')
                BEGIN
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
                        [ViewCount] int NOT NULL DEFAULT 0,
                        [AcceptedByName] nvarchar(max) NULL,
                        [AcceptedByEmail] nvarchar(max) NULL,
                        [DeclineReason] nvarchar(max) NULL,
                        [Version] int NOT NULL DEFAULT 1,
                        [ParentQuoteId] int NULL,
                        [OwnerId] int NULL,
                        [CreatedAt] datetime2 NOT NULL,
                        [LastModifiedAt] datetime2 NOT NULL,
                        CONSTRAINT [PK_Quotes] PRIMARY KEY ([Id]),
                        CONSTRAINT [FK_Quotes_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]),
                        CONSTRAINT [FK_Quotes_Companies_CompanyId] FOREIGN KEY ([CompanyId]) REFERENCES [Companies] ([Id]),
                        CONSTRAINT [FK_Quotes_Opportunities_OpportunityId] FOREIGN KEY ([OpportunityId]) REFERENCES [Opportunities] ([Id])
                    );
                    CREATE INDEX [IX_Quotes_ContactId] ON [Quotes] ([ContactId]);
                    CREATE INDEX [IX_Quotes_CompanyId] ON [Quotes] ([CompanyId]);
                    CREATE INDEX [IX_Quotes_OpportunityId] ON [Quotes] ([OpportunityId]);
                END
            ");

            // 2.1 Ensure QuoteTemplateId column exists (for existing tables created before the column was added)
            context.Database.ExecuteSqlRaw(@"
                IF EXISTS (SELECT * FROM sysobjects WHERE name='Quotes' AND xtype='U')
                AND NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('Quotes') AND name = 'QuoteTemplateId')
                BEGIN
                    ALTER TABLE [Quotes] ADD [QuoteTemplateId] int NULL;
                    PRINT 'Added QuoteTemplateId column to Quotes table.';
                END
            ");

            // 3. QuoteLineItems
            context.Database.ExecuteSqlRaw(@"
                IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='QuoteLineItems' AND xtype='U')
                BEGIN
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
                        CONSTRAINT [FK_QuoteLineItems_Quotes_QuoteId] FOREIGN KEY ([QuoteId]) REFERENCES [Quotes] ([Id]) ON DELETE CASCADE,
                        CONSTRAINT [FK_QuoteLineItems_Products_ProductId] FOREIGN KEY ([ProductId]) REFERENCES [Products] ([Id])
                    );
                    CREATE INDEX [IX_QuoteLineItems_QuoteId] ON [QuoteLineItems] ([QuoteId]);
                END
            ");
            logger.LogInformation("Ensured Quotes tables exist.");
        } catch (Exception ex) {
            logger.LogError(ex, "Failed to manually create Quotes tables.");
        }

        // OFFICE 365 AND OUTLOOK SYNC TABLES - Handled by EF Migrations
        try {
            logger.LogInformation("O365 Sync and Word Templates tables are managed by EF Migrations.");
        } catch (Exception ex) {
            logger.LogError(ex, "Failed to log sync status.");
        }

        // WEBHOOKS TABLES (External Integrations)
        try {
            // 1. Webhooks
            context.Database.ExecuteSqlRaw(@"
                IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='Webhooks' AND xtype='U')
                BEGIN
                    CREATE TABLE [Webhooks] (
                        [Id] int NOT NULL IDENTITY,
                        [Name] nvarchar(200) NOT NULL,
                        [Url] nvarchar(max) NOT NULL,
                        [Events] nvarchar(max) NOT NULL,
                        [Secret] nvarchar(max) NOT NULL,
                        [IsActive] bit NOT NULL DEFAULT 1,
                        [Description] nvarchar(max) NULL,
                        [TriggerCount] int NOT NULL DEFAULT 0,
                        [LastTriggeredAt] datetime2 NULL,
                        [LastError] nvarchar(max) NULL,
                        [FailureCount] int NOT NULL DEFAULT 0,
                        [CustomHeaders] nvarchar(max) NULL,
                        [CreatedAt] datetime2 NOT NULL,
                        [UpdatedAt] datetime2 NULL,
                        CONSTRAINT [PK_Webhooks] PRIMARY KEY ([Id])
                    );
                END
            ");

            // 2. WebhookLogs
            context.Database.ExecuteSqlRaw(@"
                IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='WebhookLogs' AND xtype='U')
                BEGIN
                    CREATE TABLE [WebhookLogs] (
                        [Id] int NOT NULL IDENTITY,
                        [WebhookId] int NOT NULL,
                        [EventType] nvarchar(100) NOT NULL,
                        [Payload] nvarchar(max) NOT NULL,
                        [StatusCode] int NOT NULL,
                        [Response] nvarchar(max) NULL,
                        [Success] bit NOT NULL,
                        [ErrorMessage] nvarchar(max) NULL,
                        [AttemptNumber] int NOT NULL DEFAULT 1,
                        [CreatedAt] datetime2 NOT NULL,
                        CONSTRAINT [PK_WebhookLogs] PRIMARY KEY ([Id]),
                        CONSTRAINT [FK_WebhookLogs_Webhooks_WebhookId] FOREIGN KEY ([WebhookId]) REFERENCES [Webhooks] ([Id]) ON DELETE CASCADE
                    );
                    CREATE INDEX [IX_WebhookLogs_WebhookId] ON [WebhookLogs] ([WebhookId]);
                END
            ");
            logger.LogInformation("Ensured Webhooks tables exist.");
        } catch (Exception ex) {
            logger.LogError(ex, "Failed to manually create Webhooks tables.");
        }

        // EMERGENCY FIX: Personal and Web Info Tables (Module 3)
        try {
            // 1. ContactPersonalInfos
            context.Database.ExecuteSqlRaw(@"
                IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='ContactPersonalInfos' AND xtype='U')
                BEGIN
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
                        [CreatedAt] datetime2 NOT NULL DEFAULT GETUTCDATE(),
                        [UpdatedAt] datetime2 NULL,
                        CONSTRAINT [PK_ContactPersonalInfos] PRIMARY KEY ([Id]),
                        CONSTRAINT [FK_ContactPersonalInfos_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]) ON DELETE CASCADE
                    );
                    CREATE UNIQUE INDEX [IX_ContactPersonalInfos_ContactId] ON [ContactPersonalInfos] ([ContactId]);
                END

                -- 1.1 Fix Schema: Ensure columns exist if table already exists
                IF EXISTS (SELECT * FROM sysobjects WHERE name='ContactPersonalInfos' AND xtype='U')
                BEGIN
                    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='ContactPersonalInfos' AND COLUMN_NAME='Spouse')
                        ALTER TABLE [ContactPersonalInfos] ADD [Spouse] nvarchar(max) NULL;
                    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='ContactPersonalInfos' AND COLUMN_NAME='Children')
                        ALTER TABLE [ContactPersonalInfos] ADD [Children] nvarchar(max) NULL;
                    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='ContactPersonalInfos' AND COLUMN_NAME='Education')
                        ALTER TABLE [ContactPersonalInfos] ADD [Education] nvarchar(max) NULL;
                    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='ContactPersonalInfos' AND COLUMN_NAME='Hobbies')
                        ALTER TABLE [ContactPersonalInfos] ADD [Hobbies] nvarchar(max) NULL;
                    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='ContactPersonalInfos' AND COLUMN_NAME='Achievements')
                        ALTER TABLE [ContactPersonalInfos] ADD [Achievements] nvarchar(max) NULL;
                    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='ContactPersonalInfos' AND COLUMN_NAME='PersonalNotes')
                        ALTER TABLE [ContactPersonalInfos] ADD [PersonalNotes] nvarchar(max) NULL;
                    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='ContactPersonalInfos' AND COLUMN_NAME='LinkedIn')
                        ALTER TABLE [ContactPersonalInfos] ADD [LinkedIn] nvarchar(max) NULL;
                    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='ContactPersonalInfos' AND COLUMN_NAME='Twitter')
                        ALTER TABLE [ContactPersonalInfos] ADD [Twitter] nvarchar(max) NULL;
                    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='ContactPersonalInfos' AND COLUMN_NAME='DateOfBirth')
                        ALTER TABLE [ContactPersonalInfos] ADD [DateOfBirth] datetime2 NULL;
                    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='ContactPersonalInfos' AND COLUMN_NAME='Anniversary')
                        ALTER TABLE [ContactPersonalInfos] ADD [Anniversary] datetime2 NULL;
                END
            ");

            // 2. ContactWebInfos
            context.Database.ExecuteSqlRaw(@"
                IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='ContactWebInfos' AND xtype='U')
                BEGIN
                    CREATE TABLE [ContactWebInfos] (
                        [Id] int NOT NULL IDENTITY,
                        [ContactId] int NOT NULL,
                        [Website] nvarchar(max) NULL,
                        [Blog] nvarchar(max) NULL,
                        [Portfolio] nvarchar(max) NULL,
                        [CreatedAt] datetime2 NOT NULL DEFAULT GETUTCDATE(),
                        [UpdatedAt] datetime2 NULL,
                        CONSTRAINT [PK_ContactWebInfos] PRIMARY KEY ([Id]),
                        CONSTRAINT [FK_ContactWebInfos_Contacts_ContactId] FOREIGN KEY ([ContactId]) REFERENCES [Contacts] ([Id]) ON DELETE CASCADE
                    );
                    CREATE UNIQUE INDEX [IX_ContactWebInfos_ContactId] ON [ContactWebInfos] ([ContactId]);
                END

                -- 2.1 Fix Schema: Ensure columns exist if table already exists
                IF EXISTS (SELECT * FROM sysobjects WHERE name='ContactWebInfos' AND xtype='U')
                BEGIN
                    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='ContactWebInfos' AND COLUMN_NAME='Website')
                        ALTER TABLE [ContactWebInfos] ADD [Website] nvarchar(max) NULL;
                    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='ContactWebInfos' AND COLUMN_NAME='Blog')
                        ALTER TABLE [ContactWebInfos] ADD [Blog] nvarchar(max) NULL;
                    IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME='ContactWebInfos' AND COLUMN_NAME='Portfolio')
                        ALTER TABLE [ContactWebInfos] ADD [Portfolio] nvarchar(max) NULL;
                END
            ");

            // 3. ContactWebLinks
            context.Database.ExecuteSqlRaw(@"
                IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='ContactWebLinks' AND xtype='U')
                BEGIN
                    CREATE TABLE [ContactWebLinks] (
                        [Id] int NOT NULL IDENTITY,
                        [ContactWebInfoId] int NOT NULL,
                        [Label] nvarchar(max) NOT NULL,
                        [Url] nvarchar(max) NOT NULL,
                        [Type] nvarchar(50) NOT NULL DEFAULT 'business',
                        [CreatedAt] datetime2 NOT NULL DEFAULT GETUTCDATE(),
                        CONSTRAINT [PK_ContactWebLinks] PRIMARY KEY ([Id]),
                        CONSTRAINT [FK_ContactWebLinks_ContactWebInfos_ContactWebInfoId] FOREIGN KEY ([ContactWebInfoId]) REFERENCES [ContactWebInfos] ([Id]) ON DELETE CASCADE
                    );
                    CREATE INDEX [IX_ContactWebLinks_ContactWebInfoId] ON [ContactWebLinks] ([ContactWebInfoId]);
                END
            ");


            logger.LogInformation("Ensured Personal and Web Info tables exist.");
        } catch (Exception ex) {
            logger.LogError(ex, "Failed to manually create Personal/Web Info tables.");
        }


        // EMERGENCY FIX: Add missing TFA columns to TenantUsers
        try {
            context.Database.ExecuteSqlRaw(@"
                IF EXISTS (SELECT * FROM sysobjects WHERE name='TenantUsers' AND xtype='U')
                BEGIN
                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('TenantUsers') AND name = 'TwoFactorEnabled')
                        ALTER TABLE [TenantUsers] ADD [TwoFactorEnabled] bit NOT NULL DEFAULT 0 WITH VALUES;
                    
                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('TenantUsers') AND name = 'TwoFactorSecret')
                        ALTER TABLE [TenantUsers] ADD [TwoFactorSecret] nvarchar(max) NULL;

                    IF NOT EXISTS (SELECT * FROM sys.columns WHERE object_id = OBJECT_ID('TenantUsers') AND name = 'TwoFactorRecoveryCodes')
                        ALTER TABLE [TenantUsers] ADD [TwoFactorRecoveryCodes] nvarchar(max) NULL;
                END
            ");
            logger.LogInformation("Ensured TenantUsers TFA columns exist.");
        } catch (Exception ex) {
            logger.LogError(ex, "Failed to update TenantUsers schema for TFA.");
        }

        // EMERGENCY FIX: Create AuditLogs table if missing
        try {
            context.Database.ExecuteSqlRaw(@"
                IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='AuditLogs' AND xtype='U')
                BEGIN
                    CREATE TABLE [AuditLogs] (
                        [Id] int NOT NULL IDENTITY,
                        [UserId] int NULL,
                        [UserName] nvarchar(max) NULL,
                        [Action] nvarchar(max) NOT NULL,
                        [EntityName] nvarchar(max) NOT NULL,
                        [EntityId] nvarchar(max) NULL,
                        [Changes] nvarchar(max) NULL,
                        [Timestamp] datetime2 NOT NULL DEFAULT GETUTCDATE(),
                        [IpAddress] nvarchar(max) NULL,
                        CONSTRAINT [PK_AuditLogs] PRIMARY KEY ([Id])
                    );
                END
            ");
            logger.LogInformation("Ensured AuditLogs table exists.");
        } catch (Exception ex) {
            logger.LogError(ex, "Failed to create AuditLogs table.");
        }

        DbInitializer.Initialize(context);
        
        // ENSURE 2FA IS ENABLED WITH KNOWN SECRET FOR VERIFICATION
        // context.Database.ExecuteSqlRaw("UPDATE TenantUsers SET TwoFactorEnabled = 1, TwoFactorSecret = 'JBSWY3DPEHPK3PXP' WHERE Email = 'admin@demo.com'");
        
        // UNCOMMENT THIS LINE TO TRUNCATE CUSTOM FIELDS TABLES (USE WITH CAUTION!)
        // DbInitializer.TruncateCustomFieldsTables(context);
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "An error occurred creating the tenant DB.");
    }

    // Initialize master database (optional for multi-tenant)
    try
    {
        var masterContext = services.GetRequiredService<MasterDbContext>();
        masterContext.Database.Migrate();
    }
    catch (Exception ex)
    {
        logger.LogWarning(ex, "Master DB migration failed - this is optional for single-tenant mode.");
    }
}

app.Run();

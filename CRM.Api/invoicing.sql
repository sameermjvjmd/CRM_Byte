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


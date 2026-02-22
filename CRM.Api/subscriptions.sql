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


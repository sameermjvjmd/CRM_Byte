IF OBJECT_ID('CustomTableRecords', 'U') IS NOT NULL DROP TABLE CustomTableRecords;
IF OBJECT_ID('CustomTableFields', 'U') IS NOT NULL DROP TABLE CustomTableFields;
IF OBJECT_ID('CustomEntities', 'U') IS NOT NULL DROP TABLE CustomEntities;

CREATE TABLE [CustomEntities] (
    [Id] int NOT NULL IDENTITY,
    [Name] nvarchar(100) NOT NULL,
    [DisplayName] nvarchar(100) NOT NULL,
    [Description] nvarchar(500) NULL,
    [CreatedAt] datetime2 NOT NULL,
    [CreatedBy] int NOT NULL,
    CONSTRAINT [PK_CustomEntities] PRIMARY KEY ([Id])
);

CREATE TABLE [CustomTableFields] (
    [Id] int NOT NULL IDENTITY,
    [CustomEntityId] int NOT NULL,
    [Name] nvarchar(100) NOT NULL,
    [DisplayName] nvarchar(100) NOT NULL,
    [DataType] nvarchar(max) NULL,
    [IsRequired] bit NOT NULL,
    [DefaultValue] nvarchar(max) NULL,
    [Options] nvarchar(max) NULL,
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

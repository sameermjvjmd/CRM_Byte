-- Create WordTemplates Table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'WordTemplates')
BEGIN
    CREATE TABLE [dbo].[WordTemplates](
        [Id] [int] IDENTITY(1,1) NOT NULL,
        [Name] [nvarchar](200) NOT NULL,
        [Description] [nvarchar](1000) NULL,
        [TemplateFile] [varbinary](max) NULL,
        [FilePath] [nvarchar](500) NULL,
        [MergeFields] [nvarchar](max) NOT NULL DEFAULT '[]',
        [IsActive] [bit] NOT NULL DEFAULT 1,
        [CreatedAt] [datetime2](7) NOT NULL DEFAULT GETUTCDATE(),
        [UpdatedAt] [datetime2](7) NULL,
        [CreatedBy] [int] NOT NULL,
        CONSTRAINT [PK_WordTemplates] PRIMARY KEY CLUSTERED ([Id] ASC)
    )
END
GO

PRINT 'WordTemplates table created successfully!'

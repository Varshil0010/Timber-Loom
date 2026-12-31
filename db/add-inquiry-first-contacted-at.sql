USE FurnitureShop;
GO

IF OBJECT_ID(N'dbo.Inquiries', N'U') IS NOT NULL
   AND COL_LENGTH(N'dbo.Inquiries', N'firstContactedAt') IS NULL
    ALTER TABLE dbo.Inquiries ADD firstContactedAt DATETIME2 NULL;
GO

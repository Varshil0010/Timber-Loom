-- Additive, rerunnable stock-timestamp support for the admin inventory page.
USE FurnitureShop;
GO

IF OBJECT_ID(N'dbo.Products', N'U') IS NOT NULL AND COL_LENGTH(N'dbo.Products', N'stockUpdatedAt') IS NULL
    ALTER TABLE dbo.Products ADD stockUpdatedAt DATETIME2 NULL
        CONSTRAINT DF_Products_stockUpdatedAt DEFAULT SYSUTCDATETIME();
GO

-- Additive, rerunnable settings for admin-controlled storefront home categories.
-- Run after setup.sql against FurnitureShop. Existing category and product data is kept.
USE FurnitureShop;
GO

IF OBJECT_ID(N'dbo.Categories', N'U') IS NULL
BEGIN
    THROW 51000, 'Run db/setup.sql before db/admin-home.sql.', 1;
END;
GO

IF COL_LENGTH(N'dbo.Categories', N'showOnHome') IS NULL
BEGIN
    ALTER TABLE dbo.Categories
        ADD showOnHome BIT NOT NULL
            CONSTRAINT DF_Categories_showOnHome DEFAULT (1) WITH VALUES;
END;
GO

IF COL_LENGTH(N'dbo.Categories', N'homeImageRef') IS NULL
BEGIN
    ALTER TABLE dbo.Categories
        ADD homeImageRef NVARCHAR(260) NULL;
END;
GO

-- =============================================================================
-- FurnitureShop ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â Database setup script
-- Run in SSMS against (localdb)\MSSQLLocalDB
-- Safe to re-run: uses IF NOT EXISTS guards; never drops existing data.
-- =============================================================================

USE master;
GO

-- ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ 1. Create database if missing ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = N'FurnitureShop')
BEGIN
    CREATE DATABASE FurnitureShop;
    PRINT 'Created database FurnitureShop.';
END
ELSE
    PRINT 'Database FurnitureShop already exists ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“ skipping create.';
GO

USE FurnitureShop;
GO

-- ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ 2. Categories ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬
IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.TABLES
    WHERE TABLE_NAME = 'Categories'
)
BEGIN
    CREATE TABLE Categories (
        id          INT           IDENTITY(1,1) PRIMARY KEY,
        parentId    INT           NULL REFERENCES Categories(id),
        name        NVARCHAR(120) NOT NULL,
        slug        NVARCHAR(120) NOT NULL UNIQUE,
        sortOrder   INT           NOT NULL DEFAULT 0,
        isVisible   BIT           NOT NULL DEFAULT 1,
        createdAt   DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME()
    );
    PRINT 'Created table Categories.';
END
ELSE
    PRINT 'Table Categories already exists ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“ skipping create.';
GO

-- ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ 3. Products ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬
IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.TABLES
    WHERE TABLE_NAME = 'Products'
)
BEGIN
    CREATE TABLE Products (
        id            INT             IDENTITY(1,1) PRIMARY KEY,
        categoryId    INT             NOT NULL REFERENCES Categories(id),
        sku           NVARCHAR(60)    NOT NULL UNIQUE,
        slug          NVARCHAR(160)   NOT NULL UNIQUE,
        title         NVARCHAR(220)   NOT NULL,
        productType   NVARCHAR(80)    NOT NULL,   -- e.g. Sofa, Dining Table
        brand         NVARCHAR(80)    NOT NULL,
        color         NVARCHAR(80)    NOT NULL DEFAULT 'Natural',
        price         DECIMAL(10,2)   NOT NULL,
        salePrice     DECIMAL(10,2)   NULL,        -- NULL = not on sale
        stock         INT             NOT NULL DEFAULT 0,
        isNew         BIT             NOT NULL DEFAULT 0,
        isBestSeller  BIT             NOT NULL DEFAULT 0,
        isActive      BIT             NOT NULL CONSTRAINT DF_Products_isActive DEFAULT 1,
        imageRef      NVARCHAR(260)   NOT NULL DEFAULT '/images/products/sofas.jpg',
        description   NVARCHAR(MAX)   NULL,
        createdAt     DATETIME2       NOT NULL DEFAULT SYSUTCDATETIME(),
        stockUpdatedAt DATETIME2      NULL CONSTRAINT DF_Products_stockUpdatedAt DEFAULT SYSUTCDATETIME()
    );
    PRINT 'Created table Products.';
END
ELSE
    PRINT 'Table Products already exists ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“ skipping create.';
GO

IF OBJECT_ID(N'dbo.Products', N'U') IS NOT NULL AND COL_LENGTH(N'dbo.Products', N'stockUpdatedAt') IS NULL
    ALTER TABLE dbo.Products ADD stockUpdatedAt DATETIME2 NULL CONSTRAINT DF_Products_stockUpdatedAt DEFAULT SYSUTCDATETIME();
GO

IF OBJECT_ID(N'dbo.ProductImages', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.ProductImages (
        productId INT NOT NULL,
        imagePath NVARCHAR(260) NOT NULL,
        sortOrder INT NOT NULL CONSTRAINT DF_ProductImages_sortOrder DEFAULT 0,
        CONSTRAINT PK_ProductImages PRIMARY KEY (productId, imagePath),
        CONSTRAINT FK_ProductImages_Products FOREIGN KEY (productId) REFERENCES dbo.Products(id)
    );
END
GO

IF OBJECT_ID(N'dbo.ProductImages', N'U') IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID(N'dbo.ProductImages') AND name = N'IX_ProductImages_product_sort'
)
    CREATE INDEX IX_ProductImages_product_sort ON dbo.ProductImages(productId, sortOrder, imagePath);
GO

-- ProductCategories stores every product membership, including the main
-- category already recorded in Products.categoryId. Existing links are kept.
IF OBJECT_ID(N'dbo.ProductCategories', N'U') IS NULL
BEGIN
    CREATE TABLE ProductCategories (
        productId   INT      NOT NULL REFERENCES Products(id),
        categoryId  INT      NOT NULL REFERENCES Categories(id),
        isActive    BIT      NOT NULL CONSTRAINT DF_ProductCategories_isActive DEFAULT 1,
        createdAt   DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_ProductCategories PRIMARY KEY (productId, categoryId)
    );
    PRINT 'Created table ProductCategories.';
END
ELSE
    PRINT 'Table ProductCategories already exists ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â skipping create.';
GO

-- ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ 4. Orders ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬
IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.TABLES
    WHERE TABLE_NAME = 'Orders'
)
BEGIN
    CREATE TABLE Orders (
        id            INT           IDENTITY(1,1) PRIMARY KEY,
        customerName  NVARCHAR(160) NOT NULL,
        customerEmail NVARCHAR(254) NOT NULL,
        status        NVARCHAR(40)  NOT NULL DEFAULT 'pending',
        totalAmount   DECIMAL(10,2) NOT NULL DEFAULT 0,
        createdAt     DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME()
    );
    PRINT 'Created table Orders.';
END
ELSE
    PRINT 'Table Orders already exists ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“ skipping create.';
GO

-- ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ 5. OrderItems ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬
IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.TABLES
    WHERE TABLE_NAME = 'OrderItems'
)
BEGIN
    CREATE TABLE OrderItems (
        id          INT           IDENTITY(1,1) PRIMARY KEY,
        orderId     INT           NOT NULL REFERENCES Orders(id),
        productId   INT           NOT NULL REFERENCES Products(id),
        quantity    INT           NOT NULL DEFAULT 1,
        unitPrice   DECIMAL(10,2) NOT NULL
    );
    PRINT 'Created table OrderItems.';
END
ELSE
    PRINT 'Table OrderItems already exists ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Å“ skipping create.';
GO

-- ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ 6. Sample Categories ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬
-- Uses MERGE so re-running never duplicates rows.

-- Additive inquiry tables; existing Orders and OrderItems data is preserved.
IF OBJECT_ID(N'dbo.Inquiries', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Inquiries (
        id             INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Inquiries PRIMARY KEY,
        inquiryNumber  NVARCHAR(48) NOT NULL CONSTRAINT UQ_Inquiries_inquiryNumber UNIQUE,
        inquiryType    NVARCHAR(16) NOT NULL,
        customerName   NVARCHAR(120) NOT NULL,
        customerEmail  NVARCHAR(254) NOT NULL,
        contactNumber  NVARCHAR(30) NOT NULL,
        comments       NVARCHAR(2000) NULL,
        createdAt      DATETIME2 NOT NULL CONSTRAINT DF_Inquiries_createdAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_Inquiries_inquiryType CHECK (inquiryType IN (N'single', N'list'))
    );
    PRINT 'Created table Inquiries.';
END
ELSE PRINT 'Inquiries already exists ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â skipping create.';
GO

IF OBJECT_ID(N'dbo.InquiryItems', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.InquiryItems (
        id         INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_InquiryItems PRIMARY KEY,
        inquiryId  INT NOT NULL REFERENCES dbo.Inquiries(id),
        productId  INT NOT NULL REFERENCES dbo.Products(id),
        quantity   INT NOT NULL CHECK (quantity >= 1)
    );
    PRINT 'Created table InquiryItems.';
END
ELSE PRINT 'InquiryItems already exists ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â skipping create.';
GO

-- Inquiry workflow fields are added once and never reset on setup reruns.
IF OBJECT_ID(N'dbo.Inquiries', N'U') IS NOT NULL AND COL_LENGTH(N'dbo.Inquiries', N'status') IS NULL
    ALTER TABLE dbo.Inquiries ADD status NVARCHAR(32) NOT NULL CONSTRAINT DF_Inquiries_status DEFAULT N'New' WITH VALUES;
GO
IF OBJECT_ID(N'dbo.Inquiries', N'U') IS NOT NULL AND COL_LENGTH(N'dbo.Inquiries', N'privateNotes') IS NULL
    ALTER TABLE dbo.Inquiries ADD privateNotes NVARCHAR(MAX) NULL;
GO
IF OBJECT_ID(N'dbo.Inquiries', N'U') IS NOT NULL AND COL_LENGTH(N'dbo.Inquiries', N'firstContactedAt') IS NULL
    ALTER TABLE dbo.Inquiries ADD firstContactedAt DATETIME2 NULL;
GO
IF OBJECT_ID(N'dbo.Inquiries', N'U') IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name=N'CK_Inquiries_status' AND parent_object_id=OBJECT_ID(N'dbo.Inquiries'))
    ALTER TABLE dbo.Inquiries WITH CHECK ADD CONSTRAINT CK_Inquiries_status CHECK (status IN (N'New', N'Contacted', N'Closed - Purchased', N'Closed - Not Purchased'));
GO
IF OBJECT_ID(N'dbo.Inquiries', N'U') IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'IX_Inquiries_status_createdAt' AND object_id=OBJECT_ID(N'dbo.Inquiries'))
    CREATE NONCLUSTERED INDEX IX_Inquiries_status_createdAt ON dbo.Inquiries(status, createdAt DESC) INCLUDE(inquiryNumber, customerName, customerEmail, contactNumber);
GO

-- Anonymous store analytics; no search text, contact details, or visitor identifiers.
IF OBJECT_ID(N'dbo.StoreAnalyticsEvents', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.StoreAnalyticsEvents (
        id BIGINT IDENTITY(1,1) NOT NULL CONSTRAINT PK_StoreAnalyticsEvents PRIMARY KEY,
        eventType NVARCHAR(24) NOT NULL,
        entityId INT NULL,
        createdAt DATETIME2 NOT NULL CONSTRAINT DF_StoreAnalyticsEvents_createdAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_StoreAnalyticsEvents_eventType CHECK (eventType IN (N'category-view', N'category-click', N'product-view', N'inquiry-click', N'search-no-results'))
    );
END;
GO
IF OBJECT_ID(N'dbo.StoreAnalyticsEvents', N'U') IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'IX_StoreAnalyticsEvents_createdAt_eventType' AND object_id=OBJECT_ID(N'dbo.StoreAnalyticsEvents'))
    CREATE NONCLUSTERED INDEX IX_StoreAnalyticsEvents_createdAt_eventType ON dbo.StoreAnalyticsEvents(createdAt, eventType) INCLUDE(entityId);
GO

-- Submitted search terms are recorded only after form submission and only after privacy filtering.
IF OBJECT_ID(N'dbo.StoreSearchTerms', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.StoreSearchTerms (
        id BIGINT IDENTITY(1,1) NOT NULL CONSTRAINT PK_StoreSearchTerms PRIMARY KEY,
        term NVARCHAR(120) NOT NULL,
        hasResults BIT NOT NULL,
        createdAt DATETIME2 NOT NULL CONSTRAINT DF_StoreSearchTerms_createdAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_StoreSearchTerms_term CHECK (LEN(LTRIM(RTRIM(term))) > 0)
    );
END;
GO
IF OBJECT_ID(N'dbo.StoreSearchTerms', N'U') IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'IX_StoreSearchTerms_createdAt_hasResults' AND object_id=OBJECT_ID(N'dbo.StoreSearchTerms'))
    CREATE NONCLUSTERED INDEX IX_StoreSearchTerms_createdAt_hasResults ON dbo.StoreSearchTerms(createdAt, hasResults) INCLUDE(term);
GO

MERGE Categories AS tgt
USING (VALUES
-- Top-level
    (NULL, 'New Launch',     'new-launch',     1),
    (NULL, 'Living Room',    'living-room',     2),
    (NULL, 'Bedroom',        'bedroom',         3),
    (NULL, 'Dining & Kitchen','dining-kitchen', 4),
    (NULL, 'Office',         'office',          5),
    (NULL, 'Outdoor',        'outdoor',         6),
    (NULL, 'Entryway',       'entryway',        7),
    (NULL, 'Decor',          'decor',           8),
    (NULL, 'Mirrors',        'mirrors',         9),
    (NULL, 'Lighting',       'lighting',       10),
    (NULL, 'Sale',           'sale',           11),
    (NULL, 'Blogs',          'blogs',          12),
    (NULL, 'Gift Registry',  'gift-registry',  13)
) AS src(parentId, name, slug, sortOrder)
ON tgt.slug = src.slug
WHEN NOT MATCHED THEN
    INSERT (parentId, name, slug, sortOrder)
    VALUES (src.parentId, src.name, src.slug, src.sortOrder);
GO

-- Living Room sub-categories (parentId resolved by slug)
MERGE Categories AS tgt
USING (VALUES
    ('Coffee Tables',          'coffee-tables'),
    ('Lounge Chairs',          'lounge-chairs'),
    ('Accent Chairs',          'accent-chairs'),
    ('Accent Stools',          'accent-stools'),
    ('Ottomans',               'ottomans'),
    ('Recliners',              'recliners'),
    ('Lift Chair Recliners',   'lift-chair-recliners'),
    ('Love Seats',             'love-seats'),
    ('Rockers',                'rockers'),
    ('Side Tables',            'side-tables'),
    ('Accent Tables',          'accent-tables'),
    ('Drink Tables',           'drink-tables'),
    ('Console Tables',         'console-tables'),
    ('Wooden Console Tables',  'wooden-console-tables'),
    ('TV Stands',              'tv-stands'),
    ('Sofa and Sectionals',    'sofa-and-sectionals'),
    ('Room Dividers',          'room-dividers'),
    ('Living Room Sets',       'living-room-sets')
) AS src(name, slug)
ON tgt.slug = src.slug
WHEN NOT MATCHED THEN
    INSERT (parentId, name, slug, sortOrder)
    VALUES ((SELECT id FROM Categories WHERE slug='living-room'), src.name, src.slug, 0);
GO

-- Bedroom sub-categories
MERGE Categories AS tgt
USING (VALUES
    ('Beds',                 'beds'),
    ('Bed Frames',           'bed-frames'),
    ('Mattresses',           'mattresses'),
    ('Dressers',             'dressers'),
    ('Nightstands',          'nightstands'),
    ('Wardrobes',            'wardrobes'),
    ('Bedroom Sets',         'bedroom-sets'),
    ('Headboards',           'headboards')
) AS src(name, slug)
ON tgt.slug = src.slug
WHEN NOT MATCHED THEN
    INSERT (parentId, name, slug, sortOrder)
    VALUES ((SELECT id FROM Categories WHERE slug='bedroom'), src.name, src.slug, 0);
GO

-- Dining sub-categories
MERGE Categories AS tgt
USING (VALUES
    ('Dining Tables',        'dining-tables'),
    ('Dining Chairs',        'dining-chairs'),
    ('Bar Stools',           'bar-stools'),
    ('Buffets & Sideboards', 'buffets-sideboards'),
    ('Dining Sets',          'dining-sets'),
    ('Kitchen Islands',      'kitchen-islands')
) AS src(name, slug)
ON tgt.slug = src.slug
WHEN NOT MATCHED THEN
    INSERT (parentId, name, slug, sortOrder)
    VALUES ((SELECT id FROM Categories WHERE slug='dining-kitchen'), src.name, src.slug, 0);
GO

-- Office sub-categories
MERGE Categories AS tgt
USING (VALUES
    ('Office Desks',         'office-desks'),
    ('Office Chairs',        'office-chairs'),
    ('Bookcases',            'bookcases'),
    ('Filing Cabinets',      'filing-cabinets'),
    ('Office Sets',          'office-sets')
) AS src(name, slug)
ON tgt.slug = src.slug
WHEN NOT MATCHED THEN
    INSERT (parentId, name, slug, sortOrder)
    VALUES ((SELECT id FROM Categories WHERE slug='office'), src.name, src.slug, 0);
GO

PRINT 'Categories seeded.';
GO

-- Upsert current menu categories without removing older category rows.
MERGE Categories AS tgt
USING (VALUES
    (N'living-room', N'Coffee Tables', N'coffee-tables', 1), (N'living-room', N'Lounge Chairs', N'lounge-chairs', 2),
    (N'living-room', N'Accent Chairs', N'accent-chairs', 3), (N'living-room', N'Ottomans', N'ottomans', 4),
    (N'living-room', N'Recliners', N'recliners', 5), (N'living-room', N'Sofas', N'sofas', 6),
    (N'living-room', N'Loveseats', N'love-seats', 7), (N'living-room', N'Side Tables', N'side-tables', 8),
    (N'living-room', N'TV Stands', N'tv-stands', 9), (N'living-room', N'Room Dividers', N'room-dividers', 10),
    (N'bedroom', N'Beds', N'beds', 1), (N'bedroom', N'Bunk Beds', N'bunk-beds', 2),
    (N'bedroom', N'Headboards', N'headboards', 3), (N'bedroom', N'Night Stands', N'nightstands', 4),
    (N'bedroom', N'Dressers', N'dressers', 5), (N'bedroom', N'Wardrobes', N'wardrobes', 6),
    (N'bedroom', N'Vanity Sets', N'vanity-sets', 7), (N'bedroom', N'Mattresses', N'mattresses', 8),
    (N'bedroom', N'Bedding', N'bedding', 9),
    (N'dining-kitchen', N'Dining Sets', N'dining-sets', 1), (N'dining-kitchen', N'Dining Tables', N'dining-tables', 2),
    (N'dining-kitchen', N'Dining Chairs', N'dining-chairs', 3), (N'dining-kitchen', N'Bar Stools', N'bar-stools', 4),
    (N'dining-kitchen', N'Sideboards', N'buffets-sideboards', 5), (N'dining-kitchen', N'Bar Carts', N'bar-carts', 6),
    (N'dining-kitchen', N'Wine Racks', N'wine-racks', 7), (N'dining-kitchen', N'Kitchen Carts', N'kitchen-carts', 8),
    (N'office', N'Desks', N'office-desks', 1), (N'office', N'Office Chairs', N'office-chairs', 2),
    (N'office', N'Bookcases', N'bookcases', 3), (N'office', N'File Cabinets', N'filing-cabinets', 4),
    (N'office', N'Storage', N'office-storage', 5),
    (N'outdoor', N'Patio Sets', N'patio-sets', 1), (N'outdoor', N'Outdoor Seating', N'outdoor-seating', 2),
    (N'outdoor', N'Outdoor Tables', N'outdoor-tables', 3), (N'outdoor', N'Outdoor Decor', N'outdoor-decor', 4),
    (N'entryway', N'Entry Benches', N'entry-benches', 1), (N'entryway', N'Consoles', N'consoles', 2),
    (N'entryway', N'Shoe Racks', N'shoe-racks', 3), (N'entryway', N'Coat Racks', N'coat-racks', 4),
    (N'decor', N'Rugs', N'rugs', 1), (N'decor', N'Wall Art', N'wall-art', 2), (N'decor', N'Vases', N'vases', 3),
    (N'decor', N'Planters', N'planters', 4), (N'decor', N'Clocks', N'clocks', 5), (N'decor', N'Baskets', N'baskets', 6),
    (N'mirrors', N'Wall Mirrors', N'wall-mirrors', 1), (N'mirrors', N'Floor Mirrors', N'floor-mirrors', 2),
    (N'lighting', N'Chandeliers', N'chandeliers', 1), (N'lighting', N'Table Lamps', N'table-lamps', 2),
    (N'lighting', N'Floor Lamps', N'floor-lamps', 3), (N'lighting', N'Pendants', N'pendants', 4),
    (N'sale', N'Price Drops', N'price-drops', 1), (N'sale', N'New Arrivals', N'new-arrivals', 2),
    (N'sale', N'Clearance', N'clearance', 3)
) AS src(parentSlug, name, slug, sortOrder)
ON tgt.slug = src.slug
WHEN MATCHED THEN UPDATE SET
    tgt.parentId = (SELECT id FROM Categories WHERE slug = src.parentSlug),
    tgt.name = src.name, tgt.sortOrder = src.sortOrder, tgt.isVisible = 1
WHEN NOT MATCHED THEN INSERT (parentId, name, slug, sortOrder, isVisible)
    VALUES ((SELECT id FROM Categories WHERE slug = src.parentSlug), src.name, src.slug, src.sortOrder, 1);
GO

-- ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ 7. Sample Products ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬ÃƒÂ¢Ã¢â‚¬ÂÃ¢â€šÂ¬
-- 39 core products covering the home-page sections; subcategory samples follow below.

MERGE Products AS tgt
USING (VALUES
-- Living Room (categoryId resolved inline via subquery workaround ÃƒÂ¢Ã¢â€šÂ¬Ã¢â‚¬Â using slug join below)
 ('SKU-LR-001','haven-sofa-sectional',      'Haven Sofa Sectional',       'Sofa','TimberCo','Charcoal',   89999,  74999, 12, 0, 1, '/images/products/sofa-haven-grey.jpg', 'living-room'),
 ('SKU-LR-002','oslo-coffee-table',          'Oslo Coffee Table',          'Coffee Table','NordHome','Walnut',  24999,  19999,  8, 1, 0, '/images/products/coffee-table-sunlit.jpg', 'living-room'),
 ('SKU-LR-003','loom-lounge-chair',          'Loom Lounge Chair',          'Lounge Chair','Loom & Co','Cream',  34999,  NULL,   5, 1, 0, '/images/products/lounge-chair-fern.jpg', 'living-room'),
 ('SKU-LR-004','arc-floor-lamp',             'Arc Floor Lamp',             'Lighting','BrightNest','Brass',  12999,  9999,  20, 0, 1, '/images/products/floor-lamp-arc.jpg', 'living-room'),
 ('SKU-LR-005','haven-accent-chair',         'Haven Accent Chair',         'Accent Chair','TimberCo','Terracotta', 22999, 17999, 7, 0, 1, '/images/products/accent-chair-white.jpg', 'living-room'),
 ('SKU-LR-006','nest-ottoman',               'Nest Round Ottoman',         'Ottoman','NordHome','Sage',    14999,  NULL,   9, 1, 0, '/images/products/ottoman-tufted.jpg', 'living-room'),
 ('SKU-LR-007','rio-recliner',               'Rio Power Recliner',         'Recliner','RelaxCraft','Stone', 54999, 44999,  3, 0, 1, '/images/products/recliner-brown.jpg', 'living-room'),
 ('SKU-LR-008','metro-tv-stand',             'Metro TV Stand',             'TV Stand','Loom & Co','Ebony',  18999,  14999, 11, 0, 1, '/images/products/tv-stand-walnut.jpg', 'living-room'),
-- Bedroom
 ('SKU-BD-001','haven-platform-bed-queen',   'Haven Platform Bed Queen',   'Bed','TimberCo','Walnut',    64999,  NULL,   6, 1, 0, '/images/products/bed-haven-platform.jpg', 'bedroom'),
 ('SKU-BD-002','luna-nightstand',            'Luna Floating Nightstand',   'Nightstand','NordHome','Oak',  8999,  6999,  14, 0, 1, '/images/products/nightstand-luna.jpg', 'bedroom'),
 ('SKU-BD-003','cloud-mattress-queen',       'Cloud Plush Mattress Queen', 'Mattress','SleepWell','White', 44999, 34999,  4, 1, 0, '/images/products/mattress-cloud.jpg', 'bedroom'),
 ('SKU-BD-004','haven-wardrobe-3door',       'Haven 3-Door Wardrobe',      'Wardrobe','TimberCo','White',  52999, 42999,  2, 0, 0, '/images/products/wardrobe-haven.jpg', 'bedroom'),
 ('SKU-BD-005','drift-dresser-6drawer',      'Drift 6-Drawer Dresser',     'Dresser','Loom & Co','Natural', 29999, NULL,  8, 1, 0, '/images/products/dresser-drift.jpg', 'bedroom'),
 ('SKU-BD-006','arc-bedside-lamp',           'Arc Bedside Table Lamp',     'Lighting','BrightNest','Gold', 5999, 4499,  18, 0, 1, '/images/products/table-lamps-v2.jpg', 'bedroom'),
 ('SKU-BD-007','haven-headboard-queen',      'Haven Upholstered Headboard','Headboard','TimberCo','Linen', 15999, 12999,  5, 1, 0, '/images/products/headboard-haven.jpg', 'bedroom'),
 ('SKU-BD-008','serene-bedroom-set',         'Serene Bedroom Set 4Pc',     'Bedroom Set','NordHome','Grey', 124999, 99999, 1, 0, 1, '/images/products/bedroom-set-serene.jpg', 'bedroom'),
-- Dining
 ('SKU-DK-001','mesa-dining-table-6seat',    'Mesa Dining Table 6-Seat',   'Dining Table','TimberCo','Walnut', 54999, 44999, 7, 0, 1, '/images/products/dining-table-harbor.jpg', 'dining-kitchen'),
 ('SKU-DK-002','form-dining-chair',          'Form Dining Chair',          'Dining Chair','NordHome','Black', 7999, NULL, 24, 1, 0, '/images/products/dining-chair-form.jpg', 'dining-kitchen'),
 ('SKU-DK-003','alto-bar-stool',             'Alto Counter Bar Stool',     'Bar Stool','Loom & Co','Natural', 9999, 7999, 12, 0, 1, '/images/products/bar-stool-alto.jpg', 'dining-kitchen'),
 ('SKU-DK-004','harbor-buffet',              'Harbor 3-Door Buffet',       'Buffet','TimberCo','Acacia', 38999, 30999,  3, 1, 0, '/images/products/buffet-harbor.jpg', 'dining-kitchen'),
 ('SKU-DK-005','mesa-dining-set-6pc',        'Mesa Dining Set 6-Piece',    'Dining Set','TimberCo','Walnut', 94999, 74999, 2, 0, 1, '/images/products/dining-set-costa.jpg', 'dining-kitchen'),
 ('SKU-DK-006','nook-kitchen-island',        'Nook Kitchen Island',        'Kitchen Island','NordHome','White', 29999, NULL, 5, 1, 0, '/images/products/kitchen-island-nook-reviewed.jpg', 'dining-kitchen'),
-- Office
 ('SKU-OF-001','desk-pro-standing',          'Desk Pro Standing Desk',     'Office Desk','WorkHaus','Black', 34999, 27999,  9, 0, 1, '/images/products/office-desk-pro.jpg', 'office'),
 ('SKU-OF-002','ergon-office-chair',         'Ergon Mesh Office Chair',    'Office Chair','WorkHaus','Black', 24999, NULL, 11, 1, 0, '/images/products/office-chair-ergon.jpg', 'office'),
 ('SKU-OF-003','stack-bookcase-5shelf',      'Stack 5-Shelf Bookcase',     'Bookcase','NordHome','Walnut', 19999, 15999,  6, 0, 0, '/images/products/bookcase-rook.jpg', 'office'),
 ('SKU-OF-004','haven-office-set',           'Haven Home Office Set 3Pc',  'Office Set','TimberCo','Walnut', 69999, 54999, 2, 0, 1, '/images/products/office-set-rooke.jpg', 'office'),
-- Outdoor
 ('SKU-OD-001','palma-outdoor-sofa',         'Palma Outdoor Sofa',         'Outdoor Sofa','SunCraft','Beige', 44999, 36999, 5, 1, 0, '/images/products/outdoor-sofa-palma.jpg', 'outdoor'),
 ('SKU-OD-002','palma-dining-set-4seat',     'Palma Outdoor Dining 4-Seat','Outdoor Dining Set','SunCraft','Grey', 64999, 52999, 3, 0, 1, '/images/products/outdoor-set-palma.jpg', 'outdoor'),
-- Entryway
 ('SKU-EN-001','entry-bench-storage',        'Entry Storage Bench',        'Bench','Loom & Co','Walnut', 12999, 9999, 8, 1, 0, '/images/products/entry-benches-v2.jpg', 'entryway'),
 ('SKU-EN-002','axis-console-table',         'Axis Narrow Console Table',  'Console Table','NordHome','Black', 16999, NULL, 6, 0, 1, '/images/products/consoles.jpg', 'entryway'),
-- Decor
 ('SKU-DC-001','terra-vase-set',             'Terra Ceramic Vase Set',     'Vase','ArtHouse','Terracotta', 2999, NULL, 30, 1, 0, '/images/products/vases.jpg', 'decor'),
 ('SKU-DC-002','linen-throw-blanket',        'Linen Throw Blanket',        'Textile','Loom & Co','Natural', 1999, 1499, 22, 0, 1, '/images/products/bedding.jpg', 'decor'),
-- Mirrors
 ('SKU-MR-001','arch-floor-mirror',          'Arch Floor Mirror Gold',     'Mirror','GlassHaus','Gold', 18999, 14999, 7, 0, 1, '/images/products/floor-mirror-hollywood.jpg', 'mirrors'),
 ('SKU-MR-002','round-wall-mirror',          'Round Rattan Wall Mirror',   'Mirror','ArtHouse','Natural', 7999, NULL, 12, 1, 0, '/images/products/wall-mirrors-v2.jpg', 'mirrors'),
-- Lighting
 ('SKU-LT-001','dome-pendant-light',         'Dome Pendant Light Brass',   'Pendant Light','BrightNest','Brass', 11999, 8999, 9, 0, 1, '/images/products/pendants-v2.jpg', 'lighting'),
 ('SKU-LT-002','tripod-floor-lamp',          'Tripod Floor Lamp Walnut',   'Floor Lamp','BrightNest','Walnut', 14999, NULL, 6, 1, 0, '/images/products/floor-lamp-modern.jpg', 'lighting'),
-- New Launch (living room category for FK, flagged isNew)
 ('SKU-NL-001','cove-modular-sofa',          'Cove Modular Sofa System',   'Modular Sofa','TimberCo','Slate', 109999, 89999, 4, 1, 0, '/images/products/sofa-cove-black.jpg', 'living-room'),
 ('SKU-NL-002','float-wall-shelf-set',       'Float Wall Shelf Set 3Pc',   'Wall Shelf','NordHome','Oak', 8999, NULL, 15, 1, 0, '/images/products/wall-art.jpg', 'decor'),
-- Sold-out example
 ('SKU-LR-009','haven-loveseat',             'Haven Two-Seat Love Seat',   'Love Seat','TimberCo','Cream', 44999, 36999, 0, 0, 0, '/images/products/loveseat-modern-grey.jpg', 'living-room')
) AS src(sku, slug, title, productType, brand, color, price, salePrice, stock, isNew, isBestSeller, imageRef, catSlug)
ON tgt.sku = src.sku
WHEN NOT MATCHED THEN
    INSERT (categoryId, sku, slug, title, productType, brand, color,
            price, salePrice, stock, isNew, isBestSeller, imageRef)
    VALUES (
        (SELECT id FROM Categories WHERE slug = src.catSlug),
        src.sku, src.slug, src.title, src.productType, src.brand, src.color,
        src.price, src.salePrice, src.stock, src.isNew, src.isBestSeller, src.imageRef
    );
GO

PRINT 'Products seeded.';
GO

-- Generate the approved samples. Category-specific memberships are linked below.
DECLARE @SubcategorySamplePlan TABLE (
    categorySlug NVARCHAR(120) PRIMARY KEY, parentSlug NVARCHAR(120) NOT NULL,
    titleBase NVARCHAR(180) NOT NULL, productType NVARCHAR(80) NOT NULL,
    skuPrefix NVARCHAR(12) NOT NULL, newCount INT NOT NULL, basePrice DECIMAL(10,2) NOT NULL
);
INSERT INTO @SubcategorySamplePlan VALUES
 (N'coffee-tables',N'living-room',N'Signature Coffee Table',N'Coffee Table',N'CT',3,18000),(N'lounge-chairs',N'living-room',N'Loom Lounge Chair',N'Lounge Chair',N'LC',3,29000),
 (N'accent-chairs',N'living-room',N'Haven Accent Chair',N'Accent Chair',N'AC',3,22000),(N'ottomans',N'living-room',N'Nest Ottoman',N'Ottoman',N'OT',3,12000),
 (N'recliners',N'living-room',N'Rio Recliner',N'Recliner',N'RC',3,45000),(N'sofas',N'living-room',N'Cove Sofa',N'Sofa',N'SF',2,80000),
 (N'love-seats',N'living-room',N'Haven Loveseat',N'Loveseat',N'LS',3,42000),(N'side-tables',N'living-room',N'Oslo Side Table',N'Side Table',N'ST',4,12000),
 (N'tv-stands',N'living-room',N'Metro TV Stand',N'TV Stand',N'TV',3,18000),(N'room-dividers',N'living-room',N'Canvas Room Divider',N'Room Divider',N'RD',4,16000),
 (N'beds',N'bedroom',N'Haven Platform Bed',N'Bed',N'BED',3,55000),(N'bunk-beds',N'bedroom',N'Pine Bunk Bed',N'Bunk Bed',N'BUNK',4,40000),
 (N'headboards',N'bedroom',N'Haven Headboard',N'Headboard',N'HBD',3,16000),(N'nightstands',N'bedroom',N'Luna Night Stand',N'Night Stand',N'NST',3,9000),
 (N'dressers',N'bedroom',N'Drift Dresser',N'Dresser',N'DRS',3,30000),(N'wardrobes',N'bedroom',N'Haven Wardrobe',N'Wardrobe',N'WRD',3,53000),
 (N'vanity-sets',N'bedroom',N'Serene Vanity Set',N'Vanity Set',N'VAN',4,24000),(N'mattresses',N'bedroom',N'Cloud Mattress',N'Mattress',N'MAT',3,45000),
 (N'bedding',N'bedroom',N'Linen Bedding Set',N'Bedding',N'BEDD',3,4000),(N'dining-sets',N'dining-kitchen',N'Mesa Dining Set',N'Dining Set',N'DSET',3,95000),
 (N'dining-tables',N'dining-kitchen',N'Mesa Dining Table',N'Dining Table',N'DTBL',3,52000),(N'dining-chairs',N'dining-kitchen',N'Form Dining Chair',N'Dining Chair',N'DCHR',3,8000),
 (N'bar-stools',N'dining-kitchen',N'Alto Bar Stool',N'Bar Stool',N'BSTL',3,10000),(N'buffets-sideboards',N'dining-kitchen',N'Harbor Sideboard',N'Sideboard',N'SIDE',3,38000),
 (N'bar-carts',N'dining-kitchen',N'Harbor Bar Cart',N'Bar Cart',N'BCAR',4,15000),(N'wine-racks',N'dining-kitchen',N'Oak Wine Rack',N'Wine Rack',N'WRAC',4,12000),
 (N'kitchen-carts',N'dining-kitchen',N'Nook Kitchen Cart',N'Kitchen Cart',N'KCAR',4,18000),(N'office-desks',N'office',N'Desk Pro Work Desk',N'Desk',N'DESK',3,35000),
 (N'office-chairs',N'office',N'Ergon Office Chair',N'Office Chair',N'OCHR',3,25000),(N'bookcases',N'office',N'Stack Bookcase',N'Bookcase',N'BOOK',3,20000),
 (N'filing-cabinets',N'office',N'WorkHaus File Cabinet',N'File Cabinet',N'FCAB',4,15000),(N'office-storage',N'office',N'WorkHaus Storage Cabinet',N'Office Storage',N'OSTR',4,18000),
 (N'patio-sets',N'outdoor',N'Palma Patio Set',N'Patio Set',N'PSET',3,65000),(N'outdoor-seating',N'outdoor',N'Palma Outdoor Sofa',N'Outdoor Seating',N'OSEA',3,40000),
 (N'outdoor-tables',N'outdoor',N'Palma Outdoor Table',N'Outdoor Table',N'OTBL',3,22000),(N'outdoor-decor',N'outdoor',N'SunCraft Outdoor Lantern',N'Outdoor Decor',N'ODEC',4,6000),
 (N'entry-benches',N'entryway',N'Entry Storage Bench',N'Entry Bench',N'EBEN',3,13000),(N'consoles',N'entryway',N'Axis Console Table',N'Console Table',N'ECON',3,17000),
 (N'shoe-racks',N'entryway',N'Oak Shoe Rack',N'Shoe Rack',N'SHOE',4,9000),(N'coat-racks',N'entryway',N'Entry Coat Rack',N'Coat Rack',N'COAT',4,7000),
 (N'rugs',N'decor',N'Loom Area Rug',N'Rug',N'RUG',4,12000),(N'wall-art',N'decor',N'ArtHouse Wall Art',N'Wall Art',N'WART',4,6000),
 (N'vases',N'decor',N'Terra Ceramic Vase',N'Vase',N'VASE',3,3000),(N'planters',N'decor',N'Terra Planter',N'Planter',N'PLAN',4,2500),
 (N'clocks',N'decor',N'ArtHouse Wall Clock',N'Clock',N'CLOCK',4,4000),(N'baskets',N'decor',N'Woven Storage Basket',N'Basket',N'BASK',4,3000),
 (N'wall-mirrors',N'mirrors',N'Round Wall Mirror',N'Wall Mirror',N'WMIR',3,8000),(N'floor-mirrors',N'mirrors',N'Arch Floor Mirror',N'Floor Mirror',N'FMIR',3,19000),
 (N'chandeliers',N'lighting',N'BrightNest Chandelier',N'Chandelier',N'CHAN',4,28000),(N'table-lamps',N'lighting',N'Arc Table Lamp',N'Table Lamp',N'TLMP',3,6000),
 (N'floor-lamps',N'lighting',N'Arc Floor Lamp',N'Floor Lamp',N'FLMP',2,15000),(N'pendants',N'lighting',N'Dome Pendant Light',N'Pendant Light',N'PEND',3,12000);

;WITH SampleRows AS (
 SELECT root.id AS mainCategoryId, sp.categorySlug, sp.titleBase, sp.productType, sp.skuPrefix, sp.basePrice,
        sample.n AS sampleIndex, 100 + sample.n AS sampleNumber,
        sp.basePrice + (sample.n - 1) * 500 AS samplePrice, sp.parentSlug,
        CASE sp.parentSlug WHEN N'bedroom' THEN N'NordHome' WHEN N'office' THEN N'WorkHaus'
             WHEN N'outdoor' THEN N'SunCraft' WHEN N'entryway' THEN N'Loom & Co'
             WHEN N'decor' THEN N'ArtHouse' WHEN N'mirrors' THEN N'GlassHaus'
             WHEN N'lighting' THEN N'BrightNest' ELSE N'TimberCo' END AS brand,
        CASE sample.n WHEN 1 THEN N'Walnut' WHEN 2 THEN N'Natural' WHEN 3 THEN N'Oak' ELSE N'Stone' END AS color
 FROM @SubcategorySamplePlan sp
 JOIN Categories root ON root.slug = sp.parentSlug
 CROSS APPLY (VALUES (1),(2),(3),(4)) sample(n)
 WHERE sample.n <= sp.newCount
)
MERGE Products AS tgt
USING SampleRows AS src
ON tgt.sku = CONCAT(N'SKU-',src.skuPrefix,N'-',src.sampleNumber)
WHEN NOT MATCHED THEN INSERT (categoryId,sku,slug,title,productType,brand,color,price,salePrice,stock,isNew,isBestSeller,imageRef,description)
VALUES (src.mainCategoryId,CONCAT(N'SKU-',src.skuPrefix,N'-',src.sampleNumber),
        CONCAT(LOWER(src.skuPrefix),N'-sample-',src.sampleNumber),CONCAT(src.titleBase,N' ',src.sampleNumber),
        src.productType,src.brand,src.color,src.samplePrice,
        CASE WHEN src.sampleNumber % 2 = 0 THEN ROUND(src.samplePrice * 0.9,0) ELSE NULL END,
        CASE WHEN src.sampleNumber = 104 THEN 4 ELSE 9 + (src.sampleNumber - 100) END,
        CASE WHEN src.sampleNumber = 101 THEN 1 ELSE 0 END,
        CASE WHEN src.sampleNumber = 102 THEN 1 ELSE 0 END,
        CASE src.categorySlug
             WHEN N'coffee-tables' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/coffee-table-settee.jpg' WHEN 2 THEN N'/images/products/coffee-table-oslo.jpg' WHEN 3 THEN N'/images/products/coffee-table-rustic.jpg' END
             WHEN N'lounge-chairs' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/openverse-cffda035-77c2-412d-8955-5409a1d2041a-sku-lc-101.jpg' WHEN 2 THEN N'/images/products/openverse-ff028607-794c-4e49-8373-ddfc7af804a1-sku-lc-102.jpg' WHEN 3 THEN N'/images/products/lounge-chair-fern.jpg' END
             WHEN N'accent-chairs' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/accent-chair-white.jpg' WHEN 2 THEN N'/images/products/accent-chair-white.jpg' WHEN 3 THEN N'/images/products/accent-chair-white.jpg' END
             WHEN N'ottomans' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/ottoman-tufted.jpg' WHEN 2 THEN N'/images/products/ottoman-tufted.jpg' WHEN 3 THEN N'/images/products/ottoman-tufted.jpg' END
             WHEN N'recliners' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/recliner-brown.jpg' WHEN 2 THEN N'/images/products/recliner-brown.jpg' WHEN 3 THEN N'/images/products/recliner-brown.jpg' END
             WHEN N'sofas' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/openverse-2c383e09-19ed-429e-8a9c-134615a8d261-sku-sf-101.jpg' WHEN 2 THEN N'/images/products/sofa-cove-black.jpg' END
             WHEN N'love-seats' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/loveseat-modern-grey.jpg' WHEN 2 THEN N'/images/products/loveseat-modern-grey.jpg' WHEN 3 THEN N'/images/products/loveseat-modern-grey.jpg' END
             WHEN N'side-tables' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/side-tables-v2.jpg' WHEN 2 THEN N'/images/products/side-tables-v2.jpg' WHEN 3 THEN N'/images/products/side-tables-v2.jpg' WHEN 4 THEN N'/images/products/side-tables-v2.jpg' END
             WHEN N'tv-stands' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/openverse-d705d705-56d4-439f-bc5e-1e5cb292e579-sku-tv-101.jpg' WHEN 2 THEN N'/images/products/openverse-81fb9197-fc27-4433-a43d-967e31e3a8d4-sku-tv-102.jpg' WHEN 3 THEN N'/images/products/tv-stand-walnut.jpg' END
             WHEN N'room-dividers' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/room-dividers-v2.jpg' WHEN 2 THEN N'/images/products/room-dividers-v2.jpg' WHEN 3 THEN N'/images/products/room-dividers-v2.jpg' WHEN 4 THEN N'/images/products/room-dividers-v2.jpg' END
             WHEN N'beds' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/openverse-6d332290-6db0-4ad5-948a-d0ae0efdfe8e-sku-bed-101.jpg' WHEN 2 THEN N'/images/products/bed-haven-platform.jpg' WHEN 3 THEN N'/images/products/bed-haven-platform.jpg' END
             WHEN N'bunk-beds' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/bunk-beds-v2.jpg' WHEN 2 THEN N'/images/products/bunk-beds-v2.jpg' WHEN 3 THEN N'/images/products/bunk-beds-v2.jpg' WHEN 4 THEN N'/images/products/bunk-beds-v2.jpg' END
             WHEN N'headboards' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/headboard-haven.jpg' WHEN 2 THEN N'/images/products/headboard-haven.jpg' WHEN 3 THEN N'/images/products/headboard-haven.jpg' END
             WHEN N'nightstands' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/nightstand-luna.jpg' WHEN 2 THEN N'/images/products/nightstand-luna.jpg' WHEN 3 THEN N'/images/products/nightstand-luna.jpg' END
             WHEN N'dressers' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/dresser-drift.jpg' WHEN 2 THEN N'/images/products/dresser-drift.jpg' WHEN 3 THEN N'/images/products/dresser-drift.jpg' END
             WHEN N'wardrobes' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/wardrobes-v2.jpg' WHEN 2 THEN N'/images/products/wardrobes-v2.jpg' WHEN 3 THEN N'/images/products/wardrobes-v2.jpg' END
             WHEN N'vanity-sets' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/vanity-sets-v2.jpg' WHEN 2 THEN N'/images/products/vanity-sets-v2.jpg' WHEN 3 THEN N'/images/products/vanity-sets-v2.jpg' WHEN 4 THEN N'/images/products/vanity-sets-v2.jpg' END
             WHEN N'mattresses' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/mattress-cloud.jpg' WHEN 2 THEN N'/images/products/mattress-cloud.jpg' WHEN 3 THEN N'/images/products/mattress-cloud.jpg' END
             WHEN N'bedding' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/bedding.jpg' WHEN 2 THEN N'/images/products/bedding.jpg' WHEN 3 THEN N'/images/products/bedding.jpg' END
             WHEN N'dining-sets' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/dining-set-costa.jpg' WHEN 2 THEN N'/images/products/dining-set-costa.jpg' WHEN 3 THEN N'/images/products/dining-set-costa.jpg' END
             WHEN N'dining-tables' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/dining-table-harbor.jpg' WHEN 2 THEN N'/images/products/dining-table-harbor.jpg' WHEN 3 THEN N'/images/products/dining-table-harbor.jpg' END
             WHEN N'dining-chairs' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/dining-chair-form.jpg' WHEN 2 THEN N'/images/products/dining-chair-form.jpg' WHEN 3 THEN N'/images/products/dining-chair-form.jpg' END
             WHEN N'bar-stools' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/bar-stool-alto.jpg' WHEN 2 THEN N'/images/products/bar-stool-alto.jpg' WHEN 3 THEN N'/images/products/bar-stool-alto.jpg' END
             WHEN N'buffets-sideboards' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/buffet-harbor.jpg' WHEN 2 THEN N'/images/products/buffet-harbor.jpg' WHEN 3 THEN N'/images/products/buffet-harbor.jpg' END
             WHEN N'bar-carts' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/bar-cart-elliott.jpg' WHEN 2 THEN N'/images/products/bar-cart-elliott.jpg' WHEN 3 THEN N'/images/products/bar-cart-elliott.jpg' WHEN 4 THEN N'/images/products/bar-cart-elliott.jpg' END
             WHEN N'wine-racks' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/wine-rack-beames.jpg' WHEN 2 THEN N'/images/products/wine-rack-beames.jpg' WHEN 3 THEN N'/images/products/wine-rack-beames.jpg' WHEN 4 THEN N'/images/products/wine-rack-beames.jpg' END
             WHEN N'kitchen-carts' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/bar-cart-elliott.jpg' WHEN 2 THEN N'/images/products/bar-cart-elliott.jpg' WHEN 3 THEN N'/images/products/bar-cart-elliott.jpg' WHEN 4 THEN N'/images/products/bar-cart-elliott.jpg' END
             WHEN N'office-desks' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/office-desk-pro.jpg' WHEN 2 THEN N'/images/products/office-desk-pro.jpg' WHEN 3 THEN N'/images/products/office-desk-pro.jpg' END
             WHEN N'office-chairs' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/office-chair-ergon.jpg' WHEN 2 THEN N'/images/products/office-chair-ergon.jpg' WHEN 3 THEN N'/images/products/office-chair-ergon.jpg' END
             WHEN N'bookcases' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/bookcase-rook.jpg' WHEN 2 THEN N'/images/products/bookcase-rook.jpg' WHEN 3 THEN N'/images/products/bookcase-rook.jpg' END
             WHEN N'filing-cabinets' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/filing-cabinet-open.jpg' WHEN 2 THEN N'/images/products/filing-cabinet-open.jpg' WHEN 3 THEN N'/images/products/filing-cabinet-open.jpg' WHEN 4 THEN N'/images/products/filing-cabinet-open.jpg' END
             WHEN N'office-storage' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/office-storage-v2.jpg' WHEN 2 THEN N'/images/products/office-storage-v2.jpg' WHEN 3 THEN N'/images/products/office-storage-v2.jpg' WHEN 4 THEN N'/images/products/office-storage-v2.jpg' END
             WHEN N'patio-sets' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/outdoor-set-palma.jpg' WHEN 2 THEN N'/images/products/outdoor-set-palma.jpg' WHEN 3 THEN N'/images/products/outdoor-set-palma.jpg' END
             WHEN N'outdoor-seating' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/outdoor-sofa-palma.jpg' WHEN 2 THEN N'/images/products/outdoor-sofa-palma.jpg' WHEN 3 THEN N'/images/products/outdoor-sofa-palma.jpg' END
             WHEN N'outdoor-tables' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/outdoor-table-hakeem.jpg' WHEN 2 THEN N'/images/products/outdoor-table-hakeem.jpg' WHEN 3 THEN N'/images/products/outdoor-table-hakeem.jpg' END
             WHEN N'outdoor-decor' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/outdoor-lantern-candle.jpg' WHEN 2 THEN N'/images/products/outdoor-lantern-candle.jpg' WHEN 3 THEN N'/images/products/outdoor-lantern-candle.jpg' WHEN 4 THEN N'/images/products/outdoor-lantern-candle.jpg' END
             WHEN N'entry-benches' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/entry-benches-v2.jpg' WHEN 2 THEN N'/images/products/entry-benches-v2.jpg' WHEN 3 THEN N'/images/products/entry-benches-v2.jpg' END
             WHEN N'consoles' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/console-entryway.jpg' WHEN 2 THEN N'/images/products/console-entryway.jpg' WHEN 3 THEN N'/images/products/console-entryway.jpg' END
             WHEN N'shoe-racks' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/shoe-rack-alves.jpg' WHEN 2 THEN N'/images/products/shoe-rack-alves.jpg' WHEN 3 THEN N'/images/products/shoe-rack-alves.jpg' WHEN 4 THEN N'/images/products/shoe-rack-alves.jpg' END
             WHEN N'coat-racks' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/coat-rack-wood.jpg' WHEN 2 THEN N'/images/products/coat-rack-wood.jpg' WHEN 3 THEN N'/images/products/coat-rack-wood.jpg' WHEN 4 THEN N'/images/products/coat-rack-wood.jpg' END
             WHEN N'rugs' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/rugs.jpg' WHEN 2 THEN N'/images/products/rugs.jpg' WHEN 3 THEN N'/images/products/rugs.jpg' WHEN 4 THEN N'/images/products/rugs.jpg' END
             WHEN N'wall-art' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/wall-art.jpg' WHEN 2 THEN N'/images/products/wall-art.jpg' WHEN 3 THEN N'/images/products/wall-art.jpg' WHEN 4 THEN N'/images/products/wall-art.jpg' END
             WHEN N'vases' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/vases-colorful.jpg' WHEN 2 THEN N'/images/products/vases-colorful.jpg' WHEN 3 THEN N'/images/products/vases-colorful.jpg' END
             WHEN N'planters' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/planters.jpg' WHEN 2 THEN N'/images/products/planters.jpg' WHEN 3 THEN N'/images/products/planters.jpg' WHEN 4 THEN N'/images/products/planters.jpg' END
             WHEN N'clocks' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/clocks.jpg' WHEN 2 THEN N'/images/products/clocks.jpg' WHEN 3 THEN N'/images/products/clocks.jpg' WHEN 4 THEN N'/images/products/clocks.jpg' END
             WHEN N'baskets' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/basket-woven.jpg' WHEN 2 THEN N'/images/products/basket-woven.jpg' WHEN 3 THEN N'/images/products/basket-woven.jpg' WHEN 4 THEN N'/images/products/basket-woven.jpg' END
             WHEN N'wall-mirrors' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/wall-mirrors-v2.jpg' WHEN 2 THEN N'/images/products/wall-mirrors-v2.jpg' WHEN 3 THEN N'/images/products/wall-mirrors-v2.jpg' END
             WHEN N'floor-mirrors' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/floor-mirror-hollywood.jpg' WHEN 2 THEN N'/images/products/floor-mirror-hollywood.jpg' WHEN 3 THEN N'/images/products/floor-mirror-hollywood.jpg' END
             WHEN N'chandeliers' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/chandeliers-v2.jpg' WHEN 2 THEN N'/images/products/chandeliers-v2.jpg' WHEN 3 THEN N'/images/products/chandeliers-v2.jpg' WHEN 4 THEN N'/images/products/chandeliers-v2.jpg' END
             WHEN N'table-lamps' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/table-lamps-v2.jpg' WHEN 2 THEN N'/images/products/table-lamps-v2.jpg' WHEN 3 THEN N'/images/products/table-lamps-v2.jpg' END
             WHEN N'floor-lamps' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/floor-lamp-modern.jpg' WHEN 2 THEN N'/images/products/floor-lamp-modern.jpg' END
             WHEN N'pendants' THEN CASE src.sampleIndex WHEN 1 THEN N'/images/products/pendants-v2.jpg' WHEN 2 THEN N'/images/products/pendants-v2.jpg' WHEN 3 THEN N'/images/products/pendants-v2.jpg' END
             ELSE N'/images/placeholder.svg' END,NULL);

-- Ensure a join row for every retained main category assignment.
INSERT INTO ProductCategories (productId,categoryId)
SELECT p.id,p.categoryId FROM Products p
WHERE NOT EXISTS (SELECT 1 FROM ProductCategories pc WHERE pc.productId=p.id AND pc.categoryId=p.categoryId);

DECLARE @ApprovedProductCategoryExtras TABLE (sku NVARCHAR(60),categorySlug NVARCHAR(120));
INSERT INTO @ApprovedProductCategoryExtras VALUES
 (N'SKU-LR-002',N'coffee-tables'),(N'SKU-LR-003',N'lounge-chairs'),(N'SKU-LR-005',N'accent-chairs'),
 (N'SKU-LR-006',N'ottomans'),(N'SKU-LR-007',N'recliners'),(N'SKU-LR-001',N'sofas'),(N'SKU-NL-001',N'sofas'),
 (N'SKU-LR-009',N'love-seats'),(N'SKU-LR-008',N'tv-stands'),(N'SKU-BD-001',N'beds'),
 (N'SKU-BD-007',N'headboards'),(N'SKU-BD-002',N'nightstands'),(N'SKU-BD-005',N'dressers'),
 (N'SKU-BD-004',N'wardrobes'),(N'SKU-BD-003',N'mattresses'),(N'SKU-DC-002',N'bedding'),
 (N'SKU-DK-005',N'dining-sets'),(N'SKU-DK-001',N'dining-tables'),(N'SKU-DK-002',N'dining-chairs'),
 (N'SKU-DK-003',N'bar-stools'),(N'SKU-DK-004',N'buffets-sideboards'),(N'SKU-OF-001',N'office-desks'),
 (N'SKU-OF-002',N'office-chairs'),(N'SKU-OF-003',N'bookcases'),(N'SKU-OD-002',N'patio-sets'),
 (N'SKU-OD-002',N'outdoor-tables'),(N'SKU-OD-001',N'outdoor-seating'),(N'SKU-EN-001',N'entry-benches'),
 (N'SKU-EN-002',N'consoles'),(N'SKU-DC-001',N'vases'),(N'SKU-MR-002',N'wall-mirrors'),
 (N'SKU-MR-001',N'floor-mirrors'),(N'SKU-BD-006',N'table-lamps'),(N'SKU-LR-004',N'floor-lamps'),
 (N'SKU-LT-002',N'floor-lamps'),(N'SKU-LT-001',N'pendants');

INSERT INTO ProductCategories (productId,categoryId)
SELECT p.id,c.id FROM @ApprovedProductCategoryExtras x
JOIN Products p ON p.sku=x.sku JOIN Categories c ON c.slug=x.categorySlug
WHERE NOT EXISTS (SELECT 1 FROM ProductCategories pc WHERE pc.productId=p.id AND pc.categoryId=c.id);

INSERT INTO ProductCategories (productId,categoryId)
SELECT p.id,c.id FROM Products p JOIN @SubcategorySamplePlan sp
  ON p.sku LIKE CONCAT(N'SKU-',sp.skuPrefix,N'-%')
JOIN Categories c ON c.slug=sp.categorySlug
WHERE NOT EXISTS (SELECT 1 FROM ProductCategories pc WHERE pc.productId=p.id AND pc.categoryId=c.id);

INSERT INTO ProductCategories (productId,categoryId)
SELECT p.id,c.id FROM Products p
CROSS APPLY (VALUES
 (N'price-drops',CASE WHEN p.salePrice IS NOT NULL THEN 1 ELSE 0 END),
 (N'new-arrivals',CASE WHEN p.isNew=1 THEN 1 ELSE 0 END),
 (N'clearance',CASE WHEN p.salePrice IS NOT NULL AND p.stock<=5 THEN 1 ELSE 0 END)
) membership(categorySlug,applies)
JOIN Categories c ON c.slug=membership.categorySlug
WHERE membership.applies=1
AND NOT EXISTS (SELECT 1 FROM ProductCategories pc WHERE pc.productId=p.id AND pc.categoryId=c.id);
GO



-- Seed image paths are inserted with product rows and are not rewritten on reruns.

IF NOT EXISTS (SELECT 1 FROM Orders)
BEGIN
    INSERT INTO Orders (customerName, customerEmail, status, totalAmount)
    VALUES
        ('Priya Sharma',  'priya@example.com',  'completed', 94998.00),
        ('Rahul Mehta',   'rahul@example.com',  'pending',   44999.00),
        ('Anita Desai',   'anita@example.com',  'completed', 34999.00);

    INSERT INTO OrderItems (orderId, productId, quantity, unitPrice)
    SELECT 1, id, 1, price FROM Products WHERE sku = 'SKU-LR-001'
    UNION ALL
    SELECT 1, id, 1, price FROM Products WHERE sku = 'SKU-LR-002'
    UNION ALL
    SELECT 2, id, 1, price FROM Products WHERE sku = 'SKU-BD-003'
    UNION ALL
    SELECT 3, id, 1, price FROM Products WHERE sku = 'SKU-OF-002';

    PRINT 'Sample orders and order items inserted.';
END
ELSE
    PRINT 'Orders already exist â€” skipping.';
GO

-- Admin schema is additive and rerunnable. Never changes existing product state.
IF COL_LENGTH(N'dbo.Products', N'isActive') IS NULL
    ALTER TABLE dbo.Products ADD isActive BIT NOT NULL CONSTRAINT DF_Products_isActive DEFAULT (1) WITH VALUES;
IF COL_LENGTH(N'dbo.ProductCategories', N'isActive') IS NULL
    ALTER TABLE dbo.ProductCategories ADD isActive BIT NOT NULL CONSTRAINT DF_ProductCategories_isActive DEFAULT (1) WITH VALUES;
IF OBJECT_ID(N'dbo.AdminUsers', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.AdminUsers (
        id INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_AdminUsers PRIMARY KEY,
        username NVARCHAR(100) NOT NULL,
        passwordHash NVARCHAR(255) NOT NULL,
        isActive BIT NOT NULL CONSTRAINT DF_AdminUsers_isActive DEFAULT (1),
        createdAt DATETIME2 NOT NULL CONSTRAINT DF_AdminUsers_createdAt DEFAULT SYSUTCDATETIME(),
        updatedAt DATETIME2 NOT NULL CONSTRAINT DF_AdminUsers_updatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_AdminUsers_username UNIQUE (username)
    );
END;
IF OBJECT_ID(N'dbo.AdminSessions', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.AdminSessions (
        id INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_AdminSessions PRIMARY KEY,
        tokenHash CHAR(64) NOT NULL,
        adminUserId INT NOT NULL,
        createdAt DATETIME2 NOT NULL CONSTRAINT DF_AdminSessions_createdAt DEFAULT SYSUTCDATETIME(),
        expiresAt DATETIME2 NOT NULL,
        revokedAt DATETIME2 NULL,
        lastUsedAt DATETIME2 NOT NULL CONSTRAINT DF_AdminSessions_lastUsedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_AdminSessions_tokenHash UNIQUE(tokenHash),
        CONSTRAINT FK_AdminSessions_AdminUsers FOREIGN KEY(adminUserId) REFERENCES dbo.AdminUsers(id)
    );
END;
IF OBJECT_ID(N'dbo.AdminLoginThrottle', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.AdminLoginThrottle (
        usernameKey CHAR(64) NOT NULL CONSTRAINT PK_AdminLoginThrottle PRIMARY KEY,
        failedCount INT NOT NULL CONSTRAINT DF_AdminLoginThrottle_failedCount DEFAULT (0),
        windowStartedAt DATETIME2 NOT NULL CONSTRAINT DF_AdminLoginThrottle_windowStartedAt DEFAULT SYSUTCDATETIME(),
        lockedUntil DATETIME2 NULL,
        updatedAt DATETIME2 NOT NULL CONSTRAINT DF_AdminLoginThrottle_updatedAt DEFAULT SYSUTCDATETIME()
    );
END;
GO

PRINT '=== FurnitureShop setup complete ===';
GO

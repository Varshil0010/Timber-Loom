USE FurnitureShop;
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

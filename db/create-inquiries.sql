-- Additive and safe to rerun. Existing orders and all other data are untouched.
USE FurnitureShop;
GO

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
END;
GO

IF OBJECT_ID(N'dbo.Inquiries', N'U') IS NOT NULL AND COL_LENGTH(N'dbo.Inquiries', N'firstContactedAt') IS NULL
    ALTER TABLE dbo.Inquiries ADD firstContactedAt DATETIME2 NULL;
GO

IF OBJECT_ID(N'dbo.InquiryItems', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.InquiryItems (
        id         INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_InquiryItems PRIMARY KEY,
        inquiryId  INT NOT NULL,
        productId  INT NOT NULL,
        quantity   INT NOT NULL,
        CONSTRAINT FK_InquiryItems_Inquiries FOREIGN KEY (inquiryId) REFERENCES dbo.Inquiries(id),
        CONSTRAINT FK_InquiryItems_Products FOREIGN KEY (productId) REFERENCES dbo.Products(id),
        CONSTRAINT CK_InquiryItems_quantity CHECK (quantity >= 1)
    );
END;
GO

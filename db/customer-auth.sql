-- Customer authentication and ownership schema. Additive and safe to rerun.
-- Uses SQL Server 2016-compatible types and leaves all existing rows intact.
IF OBJECT_ID(N'dbo.Customers', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Customers (
        id INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Customers PRIMARY KEY,
        name NVARCHAR(120) NOT NULL,
        email NVARCHAR(254) NOT NULL,
        normalizedEmail NVARCHAR(254) NOT NULL,
        contactNumber NVARCHAR(30) NOT NULL,
        passwordHash NVARCHAR(255) NOT NULL,
        createdAt DATETIME2 NOT NULL CONSTRAINT DF_Customers_createdAt DEFAULT SYSUTCDATETIME(),
        updatedAt DATETIME2 NOT NULL CONSTRAINT DF_Customers_updatedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_Customers_normalizedEmail UNIQUE(normalizedEmail)
    );
END;
GO

IF OBJECT_ID(N'dbo.CustomerSessions', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.CustomerSessions (
        id INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_CustomerSessions PRIMARY KEY,
        tokenHash CHAR(64) NOT NULL,
        customerId INT NOT NULL,
        createdAt DATETIME2 NOT NULL CONSTRAINT DF_CustomerSessions_createdAt DEFAULT SYSUTCDATETIME(),
        expiresAt DATETIME2 NOT NULL,
        revokedAt DATETIME2 NULL,
        lastUsedAt DATETIME2 NOT NULL CONSTRAINT DF_CustomerSessions_lastUsedAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT UQ_CustomerSessions_tokenHash UNIQUE(tokenHash),
        CONSTRAINT FK_CustomerSessions_Customers FOREIGN KEY(customerId) REFERENCES dbo.Customers(id)
    );
END;
GO

IF OBJECT_ID(N'dbo.CustomerLoginThrottle', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.CustomerLoginThrottle (
        emailKey CHAR(64) NOT NULL CONSTRAINT PK_CustomerLoginThrottle PRIMARY KEY,
        failedCount INT NOT NULL CONSTRAINT DF_CustomerLoginThrottle_failedCount DEFAULT (0),
        windowStartedAt DATETIME2 NOT NULL CONSTRAINT DF_CustomerLoginThrottle_windowStartedAt DEFAULT SYSUTCDATETIME(),
        lockedUntil DATETIME2 NULL,
        updatedAt DATETIME2 NOT NULL CONSTRAINT DF_CustomerLoginThrottle_updatedAt DEFAULT SYSUTCDATETIME()
    );
END;
GO

IF OBJECT_ID(N'dbo.CustomerWishlistItems', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.CustomerWishlistItems (
        customerId INT NOT NULL,
        productId INT NOT NULL,
        createdAt DATETIME2 NOT NULL CONSTRAINT DF_CustomerWishlistItems_createdAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT PK_CustomerWishlistItems PRIMARY KEY(customerId, productId),
        CONSTRAINT FK_CustomerWishlistItems_Customers FOREIGN KEY(customerId) REFERENCES dbo.Customers(id),
        CONSTRAINT FK_CustomerWishlistItems_Products FOREIGN KEY(productId) REFERENCES dbo.Products(id)
    );
END;
GO

IF OBJECT_ID(N'dbo.Inquiries', N'U') IS NOT NULL AND COL_LENGTH(N'dbo.Inquiries', N'customerId') IS NULL
BEGIN
    ALTER TABLE dbo.Inquiries ADD customerId INT NULL;
END;
GO
IF OBJECT_ID(N'dbo.Inquiries', N'U') IS NOT NULL AND COL_LENGTH(N'dbo.Inquiries', N'customerId') IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name=N'FK_Inquiries_Customers' AND parent_object_id=OBJECT_ID(N'dbo.Inquiries'))
    ALTER TABLE dbo.Inquiries ADD CONSTRAINT FK_Inquiries_Customers FOREIGN KEY(customerId) REFERENCES dbo.Customers(id);
GO

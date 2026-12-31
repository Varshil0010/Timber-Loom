-- Additive, rerunnable schema for the local admin panel. No existing rows are removed.
USE FurnitureShop;
GO

IF COL_LENGTH(N'dbo.Products', N'isActive') IS NULL
BEGIN
    ALTER TABLE dbo.Products ADD isActive BIT NOT NULL
        CONSTRAINT DF_Products_isActive DEFAULT (1) WITH VALUES;
END;
GO

IF COL_LENGTH(N'dbo.ProductCategories', N'isActive') IS NULL
BEGIN
    ALTER TABLE dbo.ProductCategories ADD isActive BIT NOT NULL
        CONSTRAINT DF_ProductCategories_isActive DEFAULT (1) WITH VALUES;
END;
GO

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
GO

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
GO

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

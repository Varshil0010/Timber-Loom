-- Submitted, privacy-filtered search terms for anonymous store analytics.
-- Additive and safe to rerun; existing analytics events are not changed.
USE FurnitureShop;
GO

IF OBJECT_ID(N'dbo.StoreSearchTerms', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.StoreSearchTerms (
        id        BIGINT IDENTITY(1,1) NOT NULL CONSTRAINT PK_StoreSearchTerms PRIMARY KEY,
        term      NVARCHAR(120) NOT NULL,
        hasResults BIT NOT NULL,
        createdAt DATETIME2 NOT NULL CONSTRAINT DF_StoreSearchTerms_createdAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_StoreSearchTerms_term CHECK (LEN(LTRIM(RTRIM(term))) > 0)
    );
END;
GO

IF OBJECT_ID(N'dbo.StoreSearchTerms', N'U') IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'IX_StoreSearchTerms_createdAt_hasResults' AND object_id=OBJECT_ID(N'dbo.StoreSearchTerms'))
    CREATE NONCLUSTERED INDEX IX_StoreSearchTerms_createdAt_hasResults
        ON dbo.StoreSearchTerms(createdAt, hasResults) INCLUDE(term);
GO

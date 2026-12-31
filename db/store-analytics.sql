-- Anonymous, additive, rerunnable storefront analytics events.
USE FurnitureShop;
GO

IF OBJECT_ID(N'dbo.StoreAnalyticsEvents', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.StoreAnalyticsEvents (
        id        BIGINT IDENTITY(1,1) NOT NULL CONSTRAINT PK_StoreAnalyticsEvents PRIMARY KEY,
        eventType NVARCHAR(24) NOT NULL,
        entityId  INT NULL,
        createdAt DATETIME2 NOT NULL CONSTRAINT DF_StoreAnalyticsEvents_createdAt DEFAULT SYSUTCDATETIME(),
        CONSTRAINT CK_StoreAnalyticsEvents_eventType CHECK (eventType IN (
            N'category-view', N'category-click', N'product-view', N'inquiry-click', N'search-no-results'
        ))
    );
END;
GO

IF OBJECT_ID(N'dbo.StoreAnalyticsEvents', N'U') IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'IX_StoreAnalyticsEvents_createdAt_eventType' AND object_id=OBJECT_ID(N'dbo.StoreAnalyticsEvents'))
    CREATE NONCLUSTERED INDEX IX_StoreAnalyticsEvents_createdAt_eventType
        ON dbo.StoreAnalyticsEvents(createdAt, eventType) INCLUDE(entityId);
GO

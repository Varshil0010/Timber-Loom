-- Additive, rerunnable inquiry workflow fields. Preserves all inquiry data.
USE FurnitureShop;
GO

IF OBJECT_ID(N'dbo.Inquiries', N'U') IS NOT NULL AND COL_LENGTH(N'dbo.Inquiries', N'status') IS NULL
    ALTER TABLE dbo.Inquiries ADD status NVARCHAR(32) NOT NULL
        CONSTRAINT DF_Inquiries_status DEFAULT N'New' WITH VALUES;
GO

IF OBJECT_ID(N'dbo.Inquiries', N'U') IS NOT NULL AND COL_LENGTH(N'dbo.Inquiries', N'privateNotes') IS NULL
    ALTER TABLE dbo.Inquiries ADD privateNotes NVARCHAR(MAX) NULL;
GO

IF OBJECT_ID(N'dbo.Inquiries', N'U') IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name=N'CK_Inquiries_status' AND parent_object_id=OBJECT_ID(N'dbo.Inquiries'))
BEGIN
    ALTER TABLE dbo.Inquiries WITH CHECK ADD CONSTRAINT CK_Inquiries_status
        CHECK (status IN (N'New', N'Contacted', N'Closed - Purchased', N'Closed - Not Purchased'));
END;
GO

IF OBJECT_ID(N'dbo.Inquiries', N'U') IS NOT NULL
   AND NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name=N'IX_Inquiries_status_createdAt' AND object_id=OBJECT_ID(N'dbo.Inquiries'))
    CREATE NONCLUSTERED INDEX IX_Inquiries_status_createdAt
        ON dbo.Inquiries(status, createdAt DESC) INCLUDE(inquiryNumber, customerName, customerEmail, contactNumber);
GO

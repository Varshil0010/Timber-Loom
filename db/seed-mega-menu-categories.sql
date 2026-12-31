-- Add or refresh the mega-menu categories in FurnitureShop.
-- Safe to run repeatedly. Existing categories and product references are kept;
-- this script does not delete rows or change Products.categoryId.

USE FurnitureShop;
GO

MERGE Categories AS target
USING (VALUES
    (N'Living Room', N'living-room', 2),
    (N'Bedroom', N'bedroom', 3),
    (N'Dining & Kitchen', N'dining-kitchen', 4),
    (N'Office', N'office', 5),
    (N'Outdoor', N'outdoor', 6),
    (N'Entryway', N'entryway', 7),
    (N'Decor', N'decor', 8),
    (N'Mirrors', N'mirrors', 9),
    (N'Lighting', N'lighting', 10),
    (N'Sale', N'sale', 11)
) AS source(name, slug, sortOrder)
ON target.slug = source.slug
WHEN MATCHED THEN UPDATE SET
    target.name = source.name,
    target.parentId = NULL,
    target.sortOrder = source.sortOrder,
    target.isVisible = 1
WHEN NOT MATCHED THEN INSERT (parentId, name, slug, sortOrder, isVisible)
    VALUES (NULL, source.name, source.slug, source.sortOrder, 1);
GO

DECLARE @MenuCategories TABLE (
    parentSlug NVARCHAR(120) NOT NULL,
    name NVARCHAR(120) NOT NULL,
    slug NVARCHAR(120) NOT NULL PRIMARY KEY,
    sortOrder INT NOT NULL
);

INSERT INTO @MenuCategories (parentSlug, name, slug, sortOrder) VALUES
    (N'living-room', N'Coffee Tables', N'coffee-tables', 1),
    (N'living-room', N'Lounge Chairs', N'lounge-chairs', 2),
    (N'living-room', N'Accent Chairs', N'accent-chairs', 3),
    (N'living-room', N'Ottomans', N'ottomans', 4),
    (N'living-room', N'Recliners', N'recliners', 5),
    (N'living-room', N'Sofas', N'sofas', 6),
    (N'living-room', N'Loveseats', N'love-seats', 7),
    (N'living-room', N'Side Tables', N'side-tables', 8),
    (N'living-room', N'TV Stands', N'tv-stands', 9),
    (N'living-room', N'Room Dividers', N'room-dividers', 10),

    (N'bedroom', N'Beds', N'beds', 1),
    (N'bedroom', N'Bunk Beds', N'bunk-beds', 2),
    (N'bedroom', N'Headboards', N'headboards', 3),
    (N'bedroom', N'Night Stands', N'nightstands', 4),
    (N'bedroom', N'Dressers', N'dressers', 5),
    (N'bedroom', N'Wardrobes', N'wardrobes', 6),
    (N'bedroom', N'Vanity Sets', N'vanity-sets', 7),
    (N'bedroom', N'Mattresses', N'mattresses', 8),
    (N'bedroom', N'Bedding', N'bedding', 9),

    (N'dining-kitchen', N'Dining Sets', N'dining-sets', 1),
    (N'dining-kitchen', N'Dining Tables', N'dining-tables', 2),
    (N'dining-kitchen', N'Dining Chairs', N'dining-chairs', 3),
    (N'dining-kitchen', N'Bar Stools', N'bar-stools', 4),
    (N'dining-kitchen', N'Sideboards', N'buffets-sideboards', 5),
    (N'dining-kitchen', N'Bar Carts', N'bar-carts', 6),
    (N'dining-kitchen', N'Wine Racks', N'wine-racks', 7),
    (N'dining-kitchen', N'Kitchen Carts', N'kitchen-carts', 8),

    (N'office', N'Desks', N'office-desks', 1),
    (N'office', N'Office Chairs', N'office-chairs', 2),
    (N'office', N'Bookcases', N'bookcases', 3),
    (N'office', N'File Cabinets', N'filing-cabinets', 4),
    (N'office', N'Storage', N'office-storage', 5),

    (N'outdoor', N'Patio Sets', N'patio-sets', 1),
    (N'outdoor', N'Outdoor Seating', N'outdoor-seating', 2),
    (N'outdoor', N'Outdoor Tables', N'outdoor-tables', 3),
    (N'outdoor', N'Outdoor Decor', N'outdoor-decor', 4),

    (N'entryway', N'Entry Benches', N'entry-benches', 1),
    (N'entryway', N'Consoles', N'consoles', 2),
    (N'entryway', N'Shoe Racks', N'shoe-racks', 3),
    (N'entryway', N'Coat Racks', N'coat-racks', 4),

    (N'decor', N'Rugs', N'rugs', 1),
    (N'decor', N'Wall Art', N'wall-art', 2),
    (N'decor', N'Vases', N'vases', 3),
    (N'decor', N'Planters', N'planters', 4),
    (N'decor', N'Clocks', N'clocks', 5),
    (N'decor', N'Baskets', N'baskets', 6),

    (N'mirrors', N'Wall Mirrors', N'wall-mirrors', 1),
    (N'mirrors', N'Floor Mirrors', N'floor-mirrors', 2),

    (N'lighting', N'Chandeliers', N'chandeliers', 1),
    (N'lighting', N'Table Lamps', N'table-lamps', 2),
    (N'lighting', N'Floor Lamps', N'floor-lamps', 3),
    (N'lighting', N'Pendants', N'pendants', 4),

    (N'sale', N'Price Drops', N'price-drops', 1),
    (N'sale', N'New Arrivals', N'new-arrivals', 2),
    (N'sale', N'Clearance', N'clearance', 3);

MERGE Categories AS target
USING (
    SELECT parent.id AS parentId, source.name, source.slug, source.sortOrder
    FROM @MenuCategories AS source
    INNER JOIN Categories AS parent ON parent.slug = source.parentSlug
) AS source
ON target.slug = source.slug
WHEN MATCHED THEN UPDATE SET
    target.parentId = source.parentId,
    target.name = source.name,
    target.sortOrder = source.sortOrder,
    target.isVisible = 1
WHEN NOT MATCHED THEN INSERT (parentId, name, slug, sortOrder, isVisible)
    VALUES (source.parentId, source.name, source.slug, source.sortOrder, 1);
GO

PRINT 'Mega-menu categories inserted or updated. No category or product rows were deleted.';
GO

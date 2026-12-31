-- Safe, repeatable product image updates. User-uploaded admin images are retained.
USE FurnitureShop;
GO
UPDATE dbo.Products
SET imageRef = CASE sku
  WHEN N'SKU-LR-001' THEN N'/images/products/sofa-haven-grey.jpg'
  WHEN N'SKU-LR-002' THEN N'/images/products/coffee-table-sunlit.jpg'
  WHEN N'SKU-LR-003' THEN N'/images/products/lounge-chair-fern.jpg'
  WHEN N'SKU-LR-005' THEN N'/images/products/accent-chair-white.jpg'
  WHEN N'SKU-LR-006' THEN N'/images/products/ottoman-tufted.jpg'
  WHEN N'SKU-LR-007' THEN N'/images/products/recliner-brown.jpg'
  WHEN N'SKU-LR-008' THEN N'/images/products/tv-stand-walnut.jpg'
  WHEN N'SKU-NL-001' THEN N'/images/products/sofa-cove-black.jpg'
  WHEN N'SKU-LR-009' THEN N'/images/products/loveseat-modern-grey.jpg'
  WHEN N'SKU-BD-001' THEN N'/images/products/bed-haven-platform.jpg'
  WHEN N'SKU-BD-002' THEN N'/images/products/nightstand-luna.jpg'
  WHEN N'SKU-BD-003' THEN N'/images/products/mattress-cloud.jpg'
  WHEN N'SKU-BD-004' THEN N'/images/products/wardrobe-haven.jpg'
  WHEN N'SKU-BD-005' THEN N'/images/products/dresser-drift.jpg'
  WHEN N'SKU-BD-007' THEN N'/images/products/headboard-haven.jpg'
  WHEN N'SKU-BD-008' THEN N'/images/products/bedroom-set-serene.jpg'
  WHEN N'SKU-DK-001' THEN N'/images/products/dining-table-harbor.jpg'
  WHEN N'SKU-DK-002' THEN N'/images/products/dining-chair-form.jpg'
  WHEN N'SKU-DK-003' THEN N'/images/products/bar-stool-alto.jpg'
  WHEN N'SKU-DK-004' THEN N'/images/products/buffet-harbor.jpg'
  WHEN N'SKU-DK-005' THEN N'/images/products/dining-set-costa.jpg'
  WHEN N'SKU-DK-006' THEN N'/images/products/kitchen-island-nook-reviewed.jpg'
  WHEN N'SKU-OF-001' THEN N'/images/products/office-desk-pro.jpg'
  WHEN N'SKU-OF-002' THEN N'/images/products/office-chair-ergon.jpg'
  WHEN N'SKU-OF-003' THEN N'/images/products/bookcase-rook.jpg'
  WHEN N'SKU-OF-004' THEN N'/images/products/office-set-rooke.jpg'
  WHEN N'SKU-MR-001' THEN N'/images/products/floor-mirror-hollywood.jpg'
  WHEN N'SKU-OD-001' THEN N'/images/products/outdoor-sofa-palma.jpg'
  WHEN N'SKU-OD-002' THEN N'/images/products/outdoor-set-palma.jpg'
  WHEN N'SKU-LR-004' THEN N'/images/products/floor-lamp-arc.jpg'
  WHEN N'SKU-LT-002' THEN N'/images/products/floor-lamp-modern.jpg'
  WHEN N'SKU-CT-101' THEN N'/images/products/coffee-table-settee.jpg'
  WHEN N'SKU-CT-102' THEN N'/images/products/coffee-table-oslo.jpg'
  WHEN N'SKU-CT-103' THEN N'/images/products/coffee-table-rustic.jpg'
END
WHERE sku IN (N'SKU-LR-001', N'SKU-LR-002', N'SKU-LR-003', N'SKU-LR-004', N'SKU-LR-005', N'SKU-LR-006', N'SKU-LR-007', N'SKU-LR-008', N'SKU-NL-001', N'SKU-LR-009', N'SKU-BD-001', N'SKU-BD-002', N'SKU-BD-003', N'SKU-BD-004', N'SKU-BD-005', N'SKU-BD-007', N'SKU-BD-008', N'SKU-DK-001', N'SKU-DK-002', N'SKU-DK-003', N'SKU-DK-004', N'SKU-DK-005', N'SKU-DK-006', N'SKU-OF-001', N'SKU-OF-002', N'SKU-OF-003', N'SKU-OF-004', N'SKU-MR-001', N'SKU-OD-001', N'SKU-OD-002', N'SKU-LT-002', N'SKU-CT-101', N'SKU-CT-102', N'SKU-CT-103')
  AND imageRef = N'/images/placeholder.svg';

-- Fill only placeholders for generated samples; real product and admin images are never replaced.
UPDATE dbo.Products
SET imageRef = CASE
  WHEN sku LIKE N'SKU-LC-%' THEN N'/images/products/lounge-chair-fern.jpg'
  WHEN sku LIKE N'SKU-AC-%' THEN N'/images/products/accent-chair-white.jpg'
  WHEN sku LIKE N'SKU-OT-%' THEN N'/images/products/ottoman-tufted.jpg'
  WHEN sku LIKE N'SKU-RC-%' THEN N'/images/products/recliner-brown.jpg'
  WHEN sku LIKE N'SKU-SF-%' THEN N'/images/products/sofa-cove-black.jpg'
  WHEN sku LIKE N'SKU-LS-%' THEN N'/images/products/loveseat-modern-grey.jpg'
  WHEN sku LIKE N'SKU-ST-%' THEN N'/images/products/side-tables-v2.jpg'
  WHEN sku LIKE N'SKU-TV-%' THEN N'/images/products/tv-stand-walnut.jpg'
  WHEN sku LIKE N'SKU-RD-%' THEN N'/images/products/room-dividers-v2.jpg'
  WHEN sku LIKE N'SKU-BED-%' THEN N'/images/products/bed-haven-platform.jpg'
  WHEN sku LIKE N'SKU-BUNK-%' THEN N'/images/products/bunk-beds-v2.jpg'
  WHEN sku LIKE N'SKU-HBD-%' THEN N'/images/products/headboard-haven.jpg'
  WHEN sku LIKE N'SKU-NST-%' THEN N'/images/products/nightstand-luna.jpg'
  WHEN sku LIKE N'SKU-DRS-%' THEN N'/images/products/dresser-drift.jpg'
  WHEN sku LIKE N'SKU-WRD-%' THEN N'/images/products/wardrobes-v2.jpg'
  WHEN sku LIKE N'SKU-VAN-%' THEN N'/images/products/vanity-sets-v2.jpg'
  WHEN sku LIKE N'SKU-MAT-%' THEN N'/images/products/mattress-cloud.jpg'
  WHEN sku LIKE N'SKU-BEDD-%' THEN N'/images/products/bedding.jpg'
  WHEN sku LIKE N'SKU-DSET-%' THEN N'/images/products/dining-set-costa.jpg'
  WHEN sku LIKE N'SKU-DTBL-%' THEN N'/images/products/dining-table-harbor.jpg'
  WHEN sku LIKE N'SKU-DCHR-%' THEN N'/images/products/dining-chair-form.jpg'
  WHEN sku LIKE N'SKU-BSTL-%' THEN N'/images/products/bar-stool-alto.jpg'
  WHEN sku LIKE N'SKU-SIDE-%' THEN N'/images/products/buffet-harbor.jpg'
  WHEN sku LIKE N'SKU-BCAR-%' THEN N'/images/products/bar-cart-elliott.jpg'
  WHEN sku LIKE N'SKU-WRAC-%' THEN N'/images/products/wine-rack-beames.jpg'
  WHEN sku LIKE N'SKU-KCAR-%' THEN N'/images/products/bar-cart-elliott.jpg'
  WHEN sku LIKE N'SKU-DESK-%' THEN N'/images/products/office-desk-pro.jpg'
  WHEN sku LIKE N'SKU-OCHR-%' THEN N'/images/products/office-chair-ergon.jpg'
  WHEN sku LIKE N'SKU-BOOK-%' THEN N'/images/products/bookcase-rook.jpg'
  WHEN sku LIKE N'SKU-FCAB-%' THEN N'/images/products/filing-cabinet-open.jpg'
  WHEN sku LIKE N'SKU-OSTR-%' THEN N'/images/products/office-storage-v2.jpg'
  WHEN sku LIKE N'SKU-PSET-%' THEN N'/images/products/outdoor-set-palma.jpg'
  WHEN sku LIKE N'SKU-OSEA-%' THEN N'/images/products/outdoor-sofa-palma.jpg'
  WHEN sku LIKE N'SKU-OTBL-%' THEN N'/images/products/outdoor-table-hakeem.jpg'
  WHEN sku LIKE N'SKU-ODEC-%' THEN N'/images/products/outdoor-lantern-candle.jpg'
  WHEN sku LIKE N'SKU-EBEN-%' THEN N'/images/products/entry-benches-v2.jpg'
  WHEN sku LIKE N'SKU-ECON-%' THEN N'/images/products/console-entryway.jpg'
  WHEN sku LIKE N'SKU-SHOE-%' THEN N'/images/products/shoe-rack-alves.jpg'
  WHEN sku LIKE N'SKU-COAT-%' THEN N'/images/products/coat-rack-wood.jpg'
  WHEN sku LIKE N'SKU-RUG-%' THEN N'/images/products/rugs.jpg'
  WHEN sku LIKE N'SKU-WART-%' THEN N'/images/products/wall-art.jpg'
  WHEN sku LIKE N'SKU-VASE-%' THEN N'/images/products/vases-colorful.jpg'
  WHEN sku LIKE N'SKU-PLAN-%' THEN N'/images/products/planters.jpg'
  WHEN sku LIKE N'SKU-CLOCK-%' THEN N'/images/products/clocks.jpg'
  WHEN sku LIKE N'SKU-BASK-%' THEN N'/images/products/basket-woven.jpg'
  WHEN sku LIKE N'SKU-WMIR-%' THEN N'/images/products/wall-mirrors-v2.jpg'
  WHEN sku LIKE N'SKU-FMIR-%' THEN N'/images/products/floor-mirror-hollywood.jpg'
  WHEN sku LIKE N'SKU-CHAN-%' THEN N'/images/products/chandeliers-v2.jpg'
  WHEN sku LIKE N'SKU-TLMP-%' THEN N'/images/products/table-lamps-v2.jpg'
  WHEN sku LIKE N'SKU-FLMP-%' THEN N'/images/products/floor-lamp-modern.jpg'
  WHEN sku LIKE N'SKU-PEND-%' THEN N'/images/products/pendants-v2.jpg'
END
WHERE sku LIKE N'SKU-%-10[1-4]'
  AND imageRef = N'/images/placeholder.svg';

-- Replace this specifically identified legacy mismatch only; reruns leave its corrected path intact.
UPDATE dbo.Products
SET imageRef = N'/images/products/kitchen-island-nook-reviewed.jpg'
WHERE sku = N'SKU-DK-006'
  AND imageRef = N'/images/products/kitchen-carts.jpg';

UPDATE dbo.Products
SET imageRef = N'/images/products/lounge-chair-fern.jpg'
WHERE sku = N'SKU-LR-003'
  AND imageRef = N'/images/products/lounge-chair-woven.jpg';

UPDATE dbo.Products
SET imageRef = N'/images/products/dining-set-costa.jpg'
WHERE sku = N'SKU-DK-005'
  AND imageRef = N'/images/products/dining-set-mesa.jpg';

UPDATE dbo.Products SET imageRef = N'/images/products/floor-mirror-hollywood.jpg'
WHERE sku = N'SKU-MR-001' AND imageRef = N'/images/products/floor-mirrors.jpg';

UPDATE dbo.Products SET imageRef = N'/images/products/floor-mirror-hollywood.jpg'
WHERE sku LIKE N'SKU-FMIR-%' AND imageRef = N'/images/products/floor-mirrors.jpg';

UPDATE dbo.Products SET imageRef = N'/images/products/wardrobes-v2.jpg'
WHERE sku LIKE N'SKU-WRD-%' AND imageRef = N'/images/products/wardrobe-haven.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/bar-cart-elliott.jpg'
WHERE sku LIKE N'SKU-BCAR-%' AND imageRef = N'/images/products/bar-carts.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/wine-rack-beames.jpg'
WHERE sku LIKE N'SKU-WRAC-%' AND imageRef = N'/images/products/wine-racks.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/bar-cart-elliott.jpg'
WHERE sku LIKE N'SKU-KCAR-%' AND imageRef = N'/images/products/kitchen-carts.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/filing-cabinet-open.jpg'
WHERE sku LIKE N'SKU-FCAB-%' AND imageRef = N'/images/products/filing-cabinets.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/outdoor-table-hakeem.jpg'
WHERE sku LIKE N'SKU-OTBL-%' AND imageRef = N'/images/products/outdoor-tables.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/outdoor-lantern-candle.jpg'
WHERE sku LIKE N'SKU-ODEC-%' AND imageRef = N'/images/products/outdoor-decor.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/console-entryway.jpg'
WHERE sku LIKE N'SKU-ECON-%' AND imageRef = N'/images/products/consoles.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/shoe-rack-alves.jpg'
WHERE sku LIKE N'SKU-SHOE-%' AND imageRef = N'/images/products/shoe-racks.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/coat-rack-wood.jpg'
WHERE sku LIKE N'SKU-COAT-%' AND imageRef = N'/images/products/coat-racks.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/vases-colorful.jpg'
WHERE sku LIKE N'SKU-VASE-%' AND imageRef = N'/images/products/vases.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/basket-woven.jpg'
WHERE sku LIKE N'SKU-BASK-%' AND imageRef = N'/images/products/baskets.jpg';


-- Exact old-path guards preserve reruns, unique photos, and admin uploads.
UPDATE dbo.Products SET imageRef = N'/images/products/openverse-6d332290-6db0-4ad5-948a-d0ae0efdfe8e-sku-bed-101.jpg' WHERE sku = N'SKU-BED-101' AND imageRef = N'/images/products/bed-haven-platform.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/openverse-cffda035-77c2-412d-8955-5409a1d2041a-sku-lc-101.jpg' WHERE sku = N'SKU-LC-101' AND imageRef = N'/images/products/lounge-chair-fern.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/openverse-ff028607-794c-4e49-8373-ddfc7af804a1-sku-lc-102.jpg' WHERE sku = N'SKU-LC-102' AND imageRef = N'/images/products/lounge-chair-fern.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/openverse-2c383e09-19ed-429e-8a9c-134615a8d261-sku-sf-101.jpg' WHERE sku = N'SKU-SF-101' AND imageRef = N'/images/products/sofa-haven-grey.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/openverse-d705d705-56d4-439f-bc5e-1e5cb292e579-sku-tv-101.jpg' WHERE sku = N'SKU-TV-101' AND imageRef = N'/images/products/tv-stand-walnut.jpg';
UPDATE dbo.Products SET imageRef = N'/images/products/openverse-81fb9197-fc27-4433-a43d-967e31e3a8d4-sku-tv-102.jpg' WHERE sku = N'SKU-TV-102' AND imageRef = N'/images/products/tv-stand-walnut.jpg';

GO

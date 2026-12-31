# Image replacement progress

## Resume point

- Current phase: placeholder product photos are assigned in the fallback JSON and live database; final check found 0 placeholders in either source and 1 admin-uploaded database image preserved.
- Next batch: finish legacy catalog references in Entryway, Decor, Mirrors, and Lighting, then audit homepage/editorial placements. Save a checkpoint after each main category.
- Keep this log current after every completed main category.
- Admin uploads in `public/images/products/admin/` are user content and must remain untouched.

## Audit baseline

- 39 catalog rows in `src/data/products.json` reference 36 distinct image paths; 3 product-image paths are shared by different products.
- The SQL seed contains matching existing products and generates additional sample products. `src/lib/sample-products.ts` currently assigns a shared category image to generated products. Every generated product needs its own distinct file path/photo as well.
- 136 existing image files were checked by SHA-256. Exact duplicate groups (each line is one photo, with aliases across different placements) are:

  - `products/accent-chairs.jpg`, `products/lounge-chairs.jpg`, `products/recliners.jpg`, `categories/new-launch.jpg`
  - `products/bar-carts.jpg`, `products/buffets-sideboards.jpg`, `products/kitchen-carts.jpg`, `products/wine-racks.jpg`
  - `products/bar-stools-v2.jpg`, `products/review-barstool.jpg`
  - `products/bar-stools.jpg`, `products/dining-chairs.jpg`, `categories/sale.jpg`, `menu/sale.jpg`, `hero/slide-3.jpg`
  - `products/baskets.jpg`, `products/clocks.jpg`, `products/planters.jpg`, `products/rugs.jpg`, `products/vases.jpg`, `products/wall-art.jpg`, `categories/decor.jpg`, `menu/decor.jpg`, `instagram/post-6.jpg`
  - `products/bedding.jpg`, `products/dressers.jpg`, `products/nightstands.jpg`, `products/vanity-sets.jpg`, `blogs/blog-3.jpg`, `instagram/post-3.jpg`
  - `products/beds.jpg`, `products/mattresses.jpg`, `products/wardrobes.jpg`, `categories/bedroom.jpg`, `menu/bedroom.jpg`, `hero/slide-2.jpg`, `sets/bedroom.jpg`
  - `products/bookcases-v2.jpg`, `products/office-storage-v2.jpg`, `products/review-office.jpg`
  - `products/bookcases.jpg`, `products/office-desks.jpg`, `products/office-storage.jpg`, `categories/office.jpg`, `menu/office.jpg`, `sets/office.jpg`, `instagram/post-5.jpg`
  - `products/bunk-beds-v2.jpg`, `products/review-bunk.jpg`
  - `products/bunk-beds.jpg`, `products/headboards.jpg`
  - `products/chandeliers.jpg`, `products/floor-lamps.jpg`, `products/pendants.jpg`, `products/table-lamps.jpg`, `categories/lighting.jpg`, `menu/lighting.jpg`, `instagram/post-8.jpg`
  - `products/coat-racks.jpg`, `products/consoles.jpg`, `products/entry-benches.jpg`, `products/shoe-racks.jpg`, `products/side-tables.jpg`, `products/tv-stands.jpg`, `categories/entryway.jpg`, `menu/entryway.jpg`, `instagram/post-2.jpg`
  - `products/coffee-tables-v2.jpg`, `products/review-coffee.jpg`
  - `products/coffee-tables.jpg`, `products/love-seats.jpg`, `products/sofas.jpg`, `categories/living-room.jpg`, `categories/sofas.jpg`, `menu/living-room.jpg`, `hero/slide-1.jpg`, `sets/living-room.jpg`, `instagram/post-1.jpg`
  - `products/dining-sets.jpg`, `products/dining-tables.jpg`, `categories/dining-kitchen.jpg`, `menu/dining-kitchen.jpg`, `sets/dining.jpg`, `blogs/blog-2.jpg`, `instagram/post-4.jpg`
  - `products/dining-tables-v2.jpg`, `products/review-dining.jpg`
  - `products/entry-benches-v2.jpg`, `products/review-entry.jpg`
  - `products/filing-cabinets.jpg`, `products/office-chairs.jpg`
  - `products/floor-mirrors.jpg`, `products/wall-mirrors.jpg`, `categories/mirrors.jpg`, `menu/mirrors.jpg`
  - `products/ottomans.jpg`, `products/room-dividers.jpg`, `blogs/blog-1.jpg`, `banner/everyday-living.jpg`
  - `products/outdoor-decor.jpg`, `products/outdoor-seating.jpg`, `products/outdoor-tables.jpg`, `products/patio-sets.jpg`, `categories/outdoor.jpg`, `menu/outdoor.jpg`, `instagram/post-7.jpg`
  - `products/patio-sets-v2.jpg`, `products/review-patio.jpg`
  - `products/pendants-v2.jpg`, `products/review-pendant.jpg`
  - `products/review-bedroomStorage.jpg`, `products/wardrobes-v2.jpg`
  - `products/review-divider.jpg`, `products/room-dividers-v2.jpg`
  - `products/review-lamp.jpg`, `products/table-lamps-v2.jpg`
  - `products/review-mirror.jpg`, `products/wall-mirrors-v2.jpg`
  - `products/review-side.jpg`, `products/side-tables-v2.jpg`
  - `products/review-tv.jpg`, `products/tv-stands-v2.jpg`
  - `products/review-vanity.jpg`, `products/vanity-sets-v2.jpg`

The files above are exact byte matches, so these include renamed copies. No cropped/flipped near-duplicate test has been run yet; each candidate will be visually reviewed as requested.

## Category checkpoints

| Main category | Product photo candidates inspected | Product assignments saved | Other placements audited/updated | Status |
|---|---:|---:|---:|---|
| Living Room | 12 | 12 | 0 | Catalog and generated sample photos are assigned; repeated sample photos are documented below |
| Bedroom | 7 | 7 | 0 | Catalog products assigned; Table Lamp SKU-BD-006 is pending Lighting batch |
| Dining & Kitchen | 6 | 6 | 0 | Catalog photos assigned, including a reviewed kitchen island photo |
| Office | 3 | 2 | 0 | Desk, chair, bookcase, and office set photos are assigned |
| Outdoor | 2 | 2 | 0 | Catalog and generated sample photos are assigned |
| Entryway | 0 | 0 | 0 | Not started |
| Decor | 0 | 0 | 0 | Not started |
| Mirrors | 0 | 0 | 0 | Not started |
| Lighting | 2 | 2 | 0 | Two catalog floor lamps assigned; other Lighting products remain for review |
| Homepage/editorial placements | 0 | 0 | 0 | Not started |

### Checkpoint: Placeholder product images

- Corrected `db/update-product-image-paths.sql`: catalog image paths are filled only when the current value is `/images/placeholder.svg`; generated samples are filled only when still on that placeholder. The update no longer resets any product to the placeholder.
- Ran the update against the configured FurnitureShop database. It filled 169 generated sample rows and the two office placeholder rows, then corrected specifically identified mismatched stock paths only when their old values matched those known paths.
- The database now has 0 product placeholders. It still has 1 admin-uploaded product image, which the script left alone.
- The JSON fallback has 0 product placeholders. Updated the kitchen island, bookcase, and office set to matching reviewed photos in JSON and the new-database seed.
- Coffee table samples SKU-CT-101 through SKU-CT-103 retain three distinct photos. Sofa samples SKU-SF-101 and SKU-SF-102 use two distinct photos. For the other generated subcategories, one matching reviewed photo is repeated within that subcategory; the full SKU ranges and files are listed below.
- Added Unsplash credits and regenerated `docs/image-contact-sheet.jpg` with 34 reviewed catalog photos.

### Checkpoint: Living Room / Coffee Tables

- Inspected four downloaded, distinct Unsplash photos. Each clearly shows a coffee table: one sunlit tabletop in a living room, one dark-base coffee table, one table beside a settee, and one rustic wood table with a shelf.
- Assigned 4 distinct images to SKU-LR-002 and generated SKUs SKU-CT-101 through SKU-CT-103.
- Updated the JSON fallback, new-database seed paths, and the rerunnable existing-database image update script. The SQL update excludes paths under `/images/products/admin/`.
- Added source and photographer credits to `docs/image-credits.md`.
- Files added: `coffee-table-sunlit.jpg`, `coffee-table-settee.jpg`, `coffee-table-oslo.jpg`, `coffee-table-rustic.jpg`.

### Checkpoint: Living Room / remaining catalog products

- Downloaded and inspected eight different photos for the remaining catalog products in Living Room: sofa, modular sofa, lounge chair, accent chair, ottoman, recliner, TV stand, and loveseat.
- Updated the JSON fallback, `setup.sql`, and the existing-database update script for these SKUs. New SQL updates skip admin-upload image paths.
- Generated samples now have matching photos; repeated assignments are listed in the completed sample section below.
- Added credits for all eight inspected photos to `docs/image-credits.md`.

### Checkpoint: Bedroom catalog products

- Downloaded and inspected seven distinct photos for the bed, nightstand, mattress, wardrobe, dresser, headboard, and bedroom-set products. A less specific nightstand candidate was discarded before assignment; the replacement clearly shows a bedside table. The wardrobe candidate shows a full wood closet door.
- Updated the JSON fallback, new-database seed, and rerunnable SQL image update script for SKUs SKU-BD-001 through SKU-BD-008, excluding the table lamp (SKU-BD-006), which will be handled with Lighting.
- Added source and photographer credits for all seven assigned photos to `docs/image-credits.md`.

### Checkpoint: Dining & Kitchen catalog products

- Downloaded and visually inspected six candidates. Five clearly show a dining table, dining chair, bar stool, buffet, and dining set; these are assigned to SKU-DK-001 through SKU-DK-005.
- Downloaded and reviewed a kitchen photo with a clearly identifiable island for SKU-DK-006; JSON, setup SQL, and the live database now use it.
- Updated `src/data/products.json`, `db/setup.sql`, and the repeatable existing-database update script for the five assignments. Admin-upload paths remain guarded in the database update.
- Added photographer and source credits for the five assigned photos.
- Generated Dining & Kitchen samples now use matching category photos; repeated assignments are listed below.

### Checkpoint: Office catalog products

- Downloaded and visually reviewed three Unsplash candidates. The standing desk and office chair are clearly shown and assigned to SKU-OF-001 and SKU-OF-002.
- The office set candidate was replaced with a reviewed desk, chair, and bookcase photo. SKU-OF-003 and SKU-OF-004 now use individually reviewed product photos.
- Updated JSON, new-database seed, and rerunnable existing-database SQL. Admin-upload paths remain protected.

### Checkpoint: Outdoor catalog products

- Downloaded and visually inspected two distinct Unsplash photos. A patio seating photo is assigned to SKU-OD-001; an umbrella dining set is assigned to SKU-OD-002.
- Updated JSON, new-database seed, rerunnable existing-database SQL, and image credits. Admin-upload paths remain protected.
- Generated Outdoor samples now use matching category photos; repeated assignments are listed below.

### Checkpoint: Lighting / floor lamps

- Downloaded and visually inspected two distinct Unsplash photos. The curved brass floor lamp photo is assigned to SKU-LR-004; the tall modern floor lamp photo is assigned to SKU-LT-002.
- Updated JSON, new-database seed, rerunnable existing-database SQL, and credits. This removes the shared `/images/products/floor-lamps.jpg` assignment from these two products.

## Repeated generated sample photos

All 172 generated products now have a matching photo. Coffee table samples SKU-CT-101 through SKU-CT-103 use three distinct files and sofa samples SKU-SF-101 through SKU-SF-102 use two distinct files. Each range below repeats one matching photo within that subcategory because no additional distinct reviewed photo was available.

| SKU range | Shared photo |
|---|---|
| SKU-LC-101 to SKU-LC-103 | `lounge-chair-fern.jpg` |
| SKU-AC-101 to SKU-AC-103 | `accent-chair-white.jpg` |
| SKU-OT-101 to SKU-OT-103 | `ottoman-tufted.jpg` |
| SKU-RC-101 to SKU-RC-103 | `recliner-brown.jpg` |
| SKU-LS-101 to SKU-LS-103 | `loveseat-modern-grey.jpg` |
| SKU-ST-101 to SKU-ST-104 | `side-tables-v2.jpg` |
| SKU-TV-101 to SKU-TV-103 | `tv-stand-walnut.jpg` |
| SKU-RD-101 to SKU-RD-104 | `room-dividers-v2.jpg` |
| SKU-BED-101 to SKU-BED-103 | `bed-haven-platform.jpg` |
| SKU-BUNK-101 to SKU-BUNK-104 | `bunk-beds-v2.jpg` |
| SKU-HBD-101 to SKU-HBD-103 | `headboard-haven.jpg` |
| SKU-NST-101 to SKU-NST-103 | `nightstand-luna.jpg` |
| SKU-DRS-101 to SKU-DRS-103 | `dresser-drift.jpg` |
| SKU-WRD-101 to SKU-WRD-103 | `wardrobes-v2.jpg` |
| SKU-VAN-101 to SKU-VAN-104 | `vanity-sets-v2.jpg` |
| SKU-MAT-101 to SKU-MAT-103 | `mattress-cloud.jpg` |
| SKU-BEDD-101 to SKU-BEDD-103 | `bedding.jpg` |
| SKU-DSET-101 to SKU-DSET-103 | `dining-set-costa.jpg` |
| SKU-DTBL-101 to SKU-DTBL-103 | `dining-table-harbor.jpg` |
| SKU-DCHR-101 to SKU-DCHR-103 | `dining-chair-form.jpg` |
| SKU-BSTL-101 to SKU-BSTL-103 | `bar-stool-alto.jpg` |
| SKU-SIDE-101 to SKU-SIDE-103 | `buffet-harbor.jpg` |
| SKU-BCAR-101 to SKU-BCAR-104 | `bar-cart-elliott.jpg` |
| SKU-WRAC-101 to SKU-WRAC-104 | `wine-rack-beames.jpg` |
| SKU-KCAR-101 to SKU-KCAR-104 | `bar-cart-elliott.jpg` (same reviewed rolling cart as BCAR samples) |
| SKU-DESK-101 to SKU-DESK-103 | `office-desk-pro.jpg` |
| SKU-OCHR-101 to SKU-OCHR-103 | `office-chair-ergon.jpg` |
| SKU-BOOK-101 to SKU-BOOK-103 | `bookcase-rook.jpg` |
| SKU-FCAB-101 to SKU-FCAB-104 | `filing-cabinet-open.jpg` |
| SKU-OSTR-101 to SKU-OSTR-104 | `office-storage-v2.jpg` |
| SKU-PSET-101 to SKU-PSET-103 | `outdoor-set-palma.jpg` |
| SKU-OSEA-101 to SKU-OSEA-103 | `outdoor-sofa-palma.jpg` |
| SKU-OTBL-101 to SKU-OTBL-103 | `outdoor-table-hakeem.jpg` |
| SKU-ODEC-101 to SKU-ODEC-104 | `outdoor-lantern-candle.jpg` |
| SKU-EBEN-101 to SKU-EBEN-103 | `entry-benches-v2.jpg` |
| SKU-ECON-101 to SKU-ECON-103 | `console-entryway.jpg` |
| SKU-SHOE-101 to SKU-SHOE-104 | `shoe-rack-alves.jpg` |
| SKU-COAT-101 to SKU-COAT-104 | `coat-rack-wood.jpg` |
| SKU-RUG-101 to SKU-RUG-104 | `rugs.jpg` |
| SKU-WART-101 to SKU-WART-104 | `wall-art.jpg` |
| SKU-VASE-101 to SKU-VASE-103 | `vases-colorful.jpg` |
| SKU-PLAN-101 to SKU-PLAN-104 | `planters.jpg` |
| SKU-CLOCK-101 to SKU-CLOCK-104 | `clocks.jpg` |
| SKU-BASK-101 to SKU-BASK-104 | `basket-woven.jpg` |
| SKU-WMIR-101 to SKU-WMIR-103 | `wall-mirrors-v2.jpg` |
| SKU-FMIR-101 to SKU-FMIR-103 | `floor-mirror-hollywood.jpg` |
| SKU-CHAN-101 to SKU-CHAN-104 | `chandeliers-v2.jpg` |
| SKU-TLMP-101 to SKU-TLMP-103 | `table-lamps-v2.jpg` |
| SKU-FLMP-101 to SKU-FLMP-102 | `floor-lamp-modern.jpg` |
| SKU-PEND-101 to SKU-PEND-103 | `pendants-v2.jpg` |
## Constraints

- Only Unsplash/Pexels stock photos; never use casagear.com.
- Inspect the downloaded image itself before assigning it. Search terms alone are not sufficient evidence.
- Use distinct underlying photos when available. Repeated matching generated-sample photos are listed below where no additional distinct reviewed photo was available. Reusing a product's own image in its card, detail, inquiry, or related product display is allowed.
- Do not delete product records or admin-uploaded files. If a category item has no suitable unique candidate, leave it unassigned and list it for review.

## Current incomplete work

- Reviewed stock-photo assignments saved so far: Living Room catalog plus 3 coffee-table samples, 7 Bedroom products, 5 Dining & Kitchen products, 2 Office products, and 2 Outdoor products.
- Product SKUs still needing a suitable reviewed photo include SKU-BD-006, SKU-EN-001, SKU-EN-002, SKU-DC-001, SKU-DC-002, SKU-MR-001, SKU-MR-002, and SKU-LT-001. These use legacy references and are not placeholder images.
- All 172 generated samples have matching photos; repeated photo assignments are listed above.
- The static category tiles, menu promos, hero, sets, blogs, Instagram, and banner still need replacement/a final duplicate audit. The exact SHA-256 duplicate groups above are the untouched baseline audit; repeat it after every placement batch.
- Base catalog product images remain tracked individually; generated samples reuse the matching photos listed in the subcategory table when unique photos are unavailable. Unreviewed legacy references for other products still need category work; static placements still need their separate duplicate audit.
- `docs/image-contact-sheet.jpg` currently covers 34 reviewed catalog photos and does not cover unfinished static placements.
- Lint passed. The production build passed with `next build --webpack`; the default Turbopack build could not connect to its loopback worker in this environment. No tests were run.

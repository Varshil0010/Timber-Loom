# Admin Panel Plan

Status: implemented and verified.

## Goal and boundaries

- Add a separate Next.js App Router application in `admin/`, served at `http://localhost:3001`.
- Connect the admin app and the existing store at `http://localhost:3000` to the same `(localdb)\MSSQLLocalDB` `FurnitureShop` database.
- Keep the store's root lint and build scoped to the store. Give `admin/` its own package manifest, lockfile, TypeScript config, Next config, lint config, and commands. Add `admin/**` to root ESLint ignores and root `tsconfig.json` exclusions so root `npm run lint` and `npm run build` do not traverse or bundle the admin app.
- Keep credentials in ignored local environment files. Do not add a default password, hardcoded account, or secrets to source control.
- Do not delete or drop existing tables, products, categories, orders, inquiries, or other data.

## Authentication and session design

- Add `dbo.AdminUsers` with an identity key, unique normalized username, password hash, password-hash version/parameters, active flag, created/updated timestamps, and persistent failed-login counters/lockout time.
- Use Node's built-in `scrypt` with a unique random salt and stored parameters for password hashing; compare hashes with a constant-time comparison. Store no plaintext password, reversible password value, or default credential.
- Provide an interactive setup command that prompts for the username and a masked password, validates both, and inserts the first admin account. Proposed command: `npm --prefix admin run create-admin`. It must refuse to echo or log the password and must not overwrite an existing username. Password reset/account changes will use a separate authenticated flow.
- Add an `AdminSessions` table for opaque random session tokens stored only as hashes, with admin user ID, creation/expiry/revocation timestamps, and last-used time. Authenticate and authorize every admin page data request and every mutation on the server; the browser must not decide whether an action is allowed.
- Set session cookies `HttpOnly`, `SameSite=Strict`, `Path=/`, and `Secure` when HTTPS is used. Check request origin on state-changing routes and expire/revoke sessions server-side.
- Persist login throttling in SQL so restarts do not reset it: use a rolling failed-attempt count and lockout window (for example, five failures in fifteen minutes). Return generic login errors and avoid revealing whether a username exists.

## Additive database changes

- Add `dbo.Products.isActive BIT NOT NULL` with a default of `1`, using an existence check so current rows become active and reruns do not reset later admin choices.
- Add `dbo.AdminUsers` and `dbo.AdminSessions` with guarded, additive creation. Add any login-throttle columns/table through guarded additive changes. Keep every migration rerunnable and free of `DELETE`, `DROP`, or destructive recreation.
- Preserve `Products.categoryId` as the main category. Store extra memberships in the existing `ProductCategories` table. On product save, validate all category IDs and update the main and extra links in one transaction without removing unrelated records. Ensure the main category remains linked.
- Store image paths as local public paths. Uploads go through authenticated server code into a dedicated store folder such as `public/images/products/admin/`, use generated filenames, and enforce size and image-type limits. Never accept a client-provided filesystem path.

## Admin product features

- List/search products and display their active/hidden status.
- Create products and edit all requested fields: title, SKU, price, optional sale price, main category, extra categories, stock, image, brand, color, product type, description, New, and Best Seller.
- Hide and restore through `isActive`; do not delete product rows or files. Hidden products keep their IDs and category links so restore is safe and order/inquiry history remains valid.
- Validate required fields, numeric bounds, SKU/slug uniqueness, sale price rules, image uploads, and category relationships on the server. Use parameterized SQL and transactions for related product/category writes.

## Store integration and data safety

- Make SQL the source of truth for public product reads after admin management is enabled. Add `isActive = 1` to every public SQL query path: home sections, product detail/inquiry lookup, category and collection results/options/counts, and other product listings. Reject new inquiries for inactive products on the server while keeping historical inquiry/order records intact.
- Apply the same active check to any JSON-only development fallback so hidden seed records are never emitted there. Keep admin writes in SQL; do not try to write JSON from a running server.
- Because bundled JSON cannot learn about database edits, add an explicit SQL-required/admin-managed mode for the store. In that mode, a database connection failure must return an unavailable/error state instead of serving stale JSON values. Do not silently fall back to `products.json` after admin edits; this prevents old fields and hidden products from resurfacing. Keep static JSON fallback only behind an explicit non-managed development setting.
- Change `db/setup.sql` product seeding to insert-only for existing SKUs: do not update matched product fields. Remove or constrain the blanket image-path rewrite so it only initializes newly inserted rows or rows with no image. Seed `isActive=1` only on insertion. Rerunning setup must not change admin-edited fields, image paths, categories, or inactive status.
- Keep `src/data/products.json` as initial fallback seed data only. Admin edits do not update this bundled snapshot; in SQL-required mode it is never used to override or replace the live database.
- Refreshing the store at `localhost:3000` should show SQL changes immediately, with inactive products absent from home sections and collection pages.

## Isolation and commands

The store remains the root app on port 3000. The admin app has its own dependencies and scripts under `admin/`.

```powershell
# Store, from the project root
npm run dev -- --port 3000
npm run lint
npm run build

# Admin, from the project root
npm --prefix admin run dev -- --port 3001
npm --prefix admin run lint
npm --prefix admin run build
npm --prefix admin run create-admin
```

Configure the same LocalDB connection string and database name in the local environment files for both apps. The admin environment file stays ignored. The create-admin command reads the username and password interactively and stores only the hash.

## Implementation checklist after approval

- [x] Establish the isolated `admin/` app and verify root lint/build ignore it.
- [x] Add safe, additive SQL migration for `isActive`, admin users, sessions, and persistent login throttling.
- [x] Implement interactive first-admin setup with password hashing and no default account.
- [x] Implement server-checked login, secure sessions, throttling, origin checks, and authorization on every admin action.
- [x] Implement product list/create/edit/hide/restore, image upload, and transactional main/extra category updates.
- [x] Update public store queries and inquiry validation to exclude inactive products.
- [x] Make JSON fallback and `setup.sql` unable to overwrite admin edits or reactivate hidden products.
- [x] Verify login, create, edit, hide, restore, category membership, store visibility after refresh, and preservation of edited/hidden values after rerunning `setup.sql` with clearly marked test records.
- [x] Run store lint/build and admin lint/build separately. SQL script review found no `DELETE` or `DROP` statements.

## Completion notes

- The store uses `ADMIN_MANAGED_PRODUCTS=true` so database failures cannot silently serve stale JSON after admin edits.
- Verified test product `TEST-ADMIN-VERIFY-001` remains in SQL Server with its edited values and restored active status. It is intentionally clearly marked test data; no rows were deleted.
- A temporary verification admin was used to exercise login and then deactivated. Create your own account with the interactive command below.

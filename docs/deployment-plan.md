# AWS deployment plan: storefront and admin

## Target

Run the root storefront and the separate `admin/` Next.js app on one Windows EC2 instance as two supervised production Node processes. Put an HTTPS reverse proxy in front of them, preferably using separate store and admin hostnames, and connect both to one private RDS SQL Server database. Keep the SQL port accessible only from the EC2 security group. Store writable media in one persistent directory outside deployment releases. Do not move, reset, seed over, or otherwise alter the existing LocalDB data as part of deployment preparation.

## Database drivers and environment

Both applications and `admin/scripts/create-admin.mjs` now select the driver with `MSSQL_DRIVER`:

- `MSSQL_DRIVER=msnodesqlv8` uses `MSSQL_CONNECTION_STRING` and Windows authentication. This remains the default for existing LocalDB development. Keep the LocalDB database and data as-is. The LocalDB adapter could not connect in this workspace (Node.js 26.15.1 returned an opaque `ConnectionError`), so verify the ODBC/native adapter on the intended supported Windows Node and ODBC setup before claiming a successful LocalDB connection. No LocalDB writes were issued.
- `MSSQL_DRIVER=tedious` uses the regular `mssql` package and SQL login variables `MSSQL_SERVER`, `MSSQL_PORT` (default 1433), `MSSQL_DATABASE`, `MSSQL_USER`, and `MSSQL_PASSWORD`. It enables encryption; certificate trust is enabled only if `MSSQL_TRUST_SERVER_CERTIFICATE=true`, which should not be used with production RDS.

The root app also needs `DB_AVAILABLE=true` in production or its product/category/search paths may use local JSON fallback instead of SQL. It needs `CUSTOMER_AUTH_SECRET` (40+ random characters, stable across releases) for customer session hashing. Optional build-time variables include `NEXT_PUBLIC_GA_ID` and admin `NEXT_PUBLIC_STOREFRONT_URL`. Both apps need the same `MEDIA_ROOT` and a writable `LOG_DIR`. Use ignored environment files for local work and protected service environment/AWS Secrets Manager for EC2. Do not commit secrets or put them in `NEXT_PUBLIC_*` variables.

The dependency on `msnodesqlv8` stays installed so the native Windows LocalDB mode continues to work; `mssql` remains the Tedious production driver. Production release installation/build must retain the native package if the same checkout still supports LocalDB, but production with `MSSQL_DRIVER=tedious` does not load its native adapter.
## Application file logs

Both apps write newline-delimited JSON events to `LOG_DIR` and also print each entry to stdout. Store files are named `store-YYYY-MM-DD.log`; admin files are `admin-YYYY-MM-DD.log`. Timestamps use IST (`+05:30`), and daily cleanup keeps the current day and previous 13 days. Create the folder outside release directories and grant both Windows service identities write access. Entries contain time, level, app, action, and error message. Passwords, tokens, cookies, connection strings, and customer contact/comment data are excluded; error details are withheld while the error class and safe code are retained. Logger errors are swallowed so they cannot change request results.

On Amplify, `LOG_DIR` points at the compute filesystem and may not persist across replacement or deploys; CloudWatch runtime logs remain the durable log source there. The 14-day local-file retention target requires a persistent writable filesystem such as the EC2 volume path configured in `LOG_DIR`.

## Persistent image files

Admin uploads now write below `MEDIA_ROOT\images\...\admin` and return `/media/images/...` references. Both apps have a Node route handler that reads `/media/...` from `MEDIA_ROOT` at request time, so files created after `next build` are visible without rebuilding. Use an absolute path outside the release on EC2, for example `D:\TimberLoomMedia`, and grant read/write access to both service identities. Set the same value for both services. The local example defaults to a shared sibling folder `../timber-loom-media` when started from either app directory.

Existing checked-in images remain under `public/images` and are included in each Next deployment/build, preserving current `/images/...` references. At initial deployment, copy the repository's entire `public/images` tree to `MEDIA_ROOT\images` as well, so it is in the persistent media backup. New uploads use `/media/...`. Back up the media folder with the database and include it in release/instance recovery. Do not point uploads into a release checkout.

## HTTPS and routing

- Terminate HTTPS at the reverse proxy and redirect HTTP to HTTPS. Route the store hostname to the root app and the admin hostname to the admin app. Bind Next to localhost-only ports (3000 and 3001) and block external access to those ports.
- Both apps already set session cookies `Secure` when `NODE_ENV=production`; run services in production mode behind HTTPS. Preserve their current HttpOnly and SameSite settings. Check login, logout, upload, forwarded-host handling, and same-origin request checks using the public admin hostname.
- Avoid mounting `admin/` under a URL prefix without implementing and validating a base-path/proxy design.

## LocalDB data migration to RDS

This is a later cutover task and must leave the LocalDB source untouched. First identify the authoritative database and capture table row counts; do not treat `src/data/*.json` or the setup script's sample seed rows as live data. Make a separate backup/export copy of LocalDB before migration.

Use SSMS/DACFx Export Data-tier Application to create a BACPAC, then import it into a new RDS database with SSMS or `SqlPackage`, after confirming SQL Server version/feature compatibility. A LocalDB `.bak` cannot simply be copied into RDS; native backup/restore requires the RDS-supported S3 workflow and edition compatibility. Validate schema, row counts, identity values, constraints, and representative records after import. Apply only missing schema migrations from `db/` after reviewing each script for seed inserts; do not blindly run sample inserts against imported data. Create a separate least-privilege SQL login and use it for both apps. Never delete or overwrite the LocalDB database; keep it available as the unchanged source and rollback reference.

Before final cutover, pause writes, make a final export, import/verify the final state, copy/check image files, then point both production services at RDS with `MSSQL_DRIVER=tedious` and `DB_AVAILABLE=true`. Keep backups and test RDS restore independently.

## Windows EC2 build and service start

Install a supported Node.js LTS release compatible with the pinned Next.js version, Git, and required Windows runtime components. The sandbox used the documented Next.js webpack build option because its loopback policy blocked Turbopack loader workers. Build on Windows from the intended release commit:

```powershell
Set-Location <repo>
npm ci
npm run build -- --webpack

Set-Location admin
npm ci
npm run build -- --webpack
```

Configure two Windows services with explicit working directories and runtime environment. Start commands are:

```powershell
# repo root
npm run start -- --hostname 127.0.0.1 --port 3000

# admin/
npm run start -- --hostname 127.0.0.1 --port 3001
```

Use a service wrapper with restart-on-failure, startup configuration, and log rotation. Stage and build a new release before switching services; keep `MEDIA_ROOT` and secrets outside that release. `next start` is the package production command; do not use `next dev` in production. Configure Windows firewall/security groups to expose HTTPS and controlled administration access only.

## Validation before launch

- Confirm LocalDB remains the selected/default local driver and existing data can still be read without running setup/seed scripts.
- Build and lint both apps on Windows; confirm each production service can read newly created `/media/...` files after build and after process restart.
- Confirm RDS TLS/SQL login access, root SQL reads with `DB_AVAILABLE=true`, admin writes visible in the store, secure cookies over HTTPS, existing `/images/...` assets, uploads, inquiries, and customer auth.
- Verify the media folder is outside release paths, shared by both services, backed up, and that neither app's secrets are tracked in Git.

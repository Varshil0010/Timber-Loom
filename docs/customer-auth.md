# Customer authentication

## Requirements and implementation

Customer accounts use the store's existing SQL Server connection through
`mssql/msnodesqlv8` and Windows Authentication. The implementation does not use
Better Auth, add a SQL driver, or touch `AdminUsers` or admin sessions.

- Registration collects name, email, contact number, and password. Email is
  normalized and unique. Customer passwords use Node.js scrypt with a fresh
  random salt and timing-safe verification.
- Login creates a random customer session token. Only its HMAC-SHA-256 hash is
  stored in SQL Server. The separate `tl_customer_session` cookie is HttpOnly,
  SameSite=Lax, Secure in production, and expires after 30 days. Logout revokes
  its database session and clears the cookie.
- Failed login attempts are limited per normalized email to five per 15-minute
  window, followed by a 15-minute lock. Sign-in failures use a generic message.
- State-changing customer and inquiry requests require a matching request
  Origin and host. Customer IDs come only from the validated customer session.
- Customers can see their own profile, database wishlist, and inquiries. Old
  inquiries remain unowned; no inquiry is linked by email. Guest inquiries and
  the existing Forminit copy remain available.
- The header account icon links to `/login` or `/account`. New pages are inside
  the existing shared store layout. Signed-in inquiry forms prefill from the
  customer profile. Guest wishlist items merge into the customer's database
  wishlist after sign-in.
- Logout and expired sessions clear the browser wishlist and inquiry cart.
  Session changes are broadcast to other tabs; the header, account page, and
  inquiry prefills recheck the current session on focus and browser history
  restoration. Account-owned wishlist data stays in SQL Server.
- Wishlist reads are explicitly non-cacheable. Signed-in heart toggles and
  removals update the visible list only after the customer-scoped database
  mutation succeeds; failures leave the item visible and show an error.
  Moving an item to Inquiry always adds it to the inquiry cart, then removes
  its wishlist row only after the server confirms the deletion.

## Database tables

`db/customer-auth.sql` is additive and safe to run more than once on SQL Server
2016. It has been applied twice to the configured `(localdb)\MSSQLLocalDB`
database, `FurnitureShop`, through Windows Authentication. It does not delete
or alter existing row values.

| Object | Purpose |
| --- | --- |
| `dbo.Customers` | Independent customer identity, normalized unique email, contact number, and scrypt password hash. |
| `dbo.CustomerSessions` | Hashed session token, customer owner, expiry, last use, and revocation timestamp. |
| `dbo.CustomerLoginThrottle` | Hashed normalized-email key and failed-login window/lockout state. |
| `dbo.CustomerWishlistItems` | Unique customer/product rows; both foreign keys are enforced. |
| `dbo.Inquiries.customerId` | Nullable foreign key for inquiries submitted with a valid customer session. Existing rows stay `NULL`. |

No customer ID is accepted from browser input for ownership decisions.

## Pages and endpoints

| Path | Behavior |
| --- | --- |
| `/register` | Creates a customer account and session. |
| `/login` | Signs in with a generic failure message. |
| `/account` | Shows the signed-in customer's profile and only their past inquiries; links to the wishlist and supports logout. |
| `/wishlist` | Uses the existing wishlist page and cards; signed-in changes persist to SQL Server, while guest changes remain in localStorage. |
| `/api/customer/register` | Validates and creates the account/session. |
| `/api/customer/login`, `/api/customer/logout` | Creates or revokes a customer session. |
| `/api/customer/me` | Returns the current customer's public profile only. |
| `/api/customer/wishlist` | Reads, toggles, removes, and merges wishlist product IDs for the session owner. |
| `/api/inquiries` | Preserves guest submission and assigns the current session owner when signed in. |

## Setup

1. Keep `MSSQL_CONNECTION_STRING` pointed at `(localdb)\MSSQLLocalDB` with
   Windows Authentication and `DB_AVAILABLE=true` for the store.
2. Set `CUSTOMER_AUTH_SECRET` in the ignored root `.env.local` to a high-entropy
   value of at least 40 characters. A local value was generated for this
   workspace; do not print it, commit it, or copy it into documentation.
3. Apply `db/customer-auth.sql` with the existing LocalDB Windows-auth
   connection. It is safe to rerun. The current configured database has already
   received the migration.
4. Restart the store dev server to load environment changes, then test
   registration, login, logout, account pages, inquiries, and wishlist sync.

## Task checklist

- [x] Confirm and retain LocalDB, SQL Server 2016, Windows Authentication, and
  `msnodesqlv8`; no Better Auth or alternate driver.
- [x] Add rerunnable customer tables and nullable inquiry ownership without
  deleting existing data; apply the migration twice successfully.
- [x] Add scrypt password hashes, HMAC-hashed session tokens, expiry, separate
  HttpOnly/SameSite cookie, logout revocation, failed-login limits, Origin
  checks, and generic login failures.
- [x] Add registration, login, logout, account profile/inquiry history, header
  account links, inquiry form prefills, and signed-in wishlist persistence and
  guest merge.
- [x] Keep customer identity isolated from admin auth and preserve guest
  inquiry/Forminit code paths.
- [x] Check two accounts' session, wishlist, and inquiry isolation in a
  rolled-back LocalDB transaction with `scripts/test-customer-auth.mjs`.
- [ ] Complete browser-based registration/login/logout, wishlist removal
  failure handling, and two-account checks against the running store. This
  workspace has no browser automation package or discoverable Chrome/Edge
  executable, so this turn could not complete that browser run. Existing
  clearly marked `browser-session-*@example.invalid` test rows and their one
  wishlist row remain untouched in LocalDB; their test sessions were revoked
  by the earlier run. No database rows were deleted.
- [ ] Add forgot-password/reset-password with expiring, single-use tokens and
  an approved mail provider.
- [ ] Add email verification, resend/expiry behavior, and define restrictions
  for unverified accounts.
- [x] Lint passes. Production build passes with Next.js Webpack mode; default
  Turbopack mode is blocked here by loopback worker access (`EACCES`).

## Test steps

1. Run `node scripts/test-customer-auth.mjs`. It creates two temporary accounts,
   sessions, wishlist rows, and inquiries in one transaction, checks owner
   isolation, repeats a wishlist save, removes it, saves it again, and rolls
   the transaction back. It prints no connection string, secret, password,
   email, or session token.
2. In the browser, register two distinct customers. Confirm duplicate email is
   rejected and each receives a distinct customer session cookie.
3. Log in with correct and incorrect passwords. Confirm invalid credentials
   share one message and repeated failures are rate limited.
4. Add different products to each wishlist and submit an inquiry as each
   account. Confirm each `/account` view contains only its owner's data.
5. Log out and verify `/account` requires login. Confirm the customer cookie is
   HttpOnly, SameSite=Lax, and Secure in production.
6. Submit a guest inquiry and confirm it still saves and reaches the existing
   Forminit copy path with no customer owner. Existing inquiry rows must remain
   unlinked even if their email matches a new account.
7. Save products as a guest, log in, and confirm the database wishlist is the
   deduplicated union. Log in again to check merge idempotence.
8. As a signed-in customer, remove a product with the heart and verify only
   that customer's row is deleted. Repeat with Move to Inquiry and confirm the
   product enters the inquiry cart. Simulate an API/database failure and
   confirm the wishlist item remains visible with an error.
9. Confirm customer credentials and cookies do not grant access to admin pages
   or APIs, and the existing admin login still works independently.
10. Test request Origin rejection for customer and inquiry mutations.
11. When recovery and verification are added, test expired/used reset links,
    mail failures, expired verification links, resend limits, and the chosen
    unverified-account restrictions.

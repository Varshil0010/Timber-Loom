# Admin Inquiries Plan

Status: implemented; submitted-search analytics extension in progress.

## Goal and boundaries

Add an authenticated Inquiries section to the existing `admin/` app. Read the existing `dbo.Inquiries` and `dbo.InquiryItems` records, and let admins track inquiry status and private follow-up notes. Preserve all inquiry and item rows. Use the existing SQL Server connection, admin session checks, UI conventions, and dependencies; add no libraries.

## Phase 1 — Additive schema and server data layer

- Inspect and use the existing inquiry fields: inquiry number/type, customer name, email, phone, comments, creation time, optional customer ID, and item rows with product IDs and quantities.
- Add nullable `status` and `privateNotes` columns to `dbo.Inquiries` using existence checks. Set newly added status values to `New` for existing records with a default constraint for future records. Do not change any existing status or note values on reruns.
- Constrain status to `New`, `Contacted`, `Closed - Purchased`, or `Closed - Not Purchased`. Add a useful index for status/date listing only if it does not already exist.
- Provide a standalone rerunnable SQL Server 2016 script and matching guarded additions in `db/setup.sql`. Do not use `DELETE`, `DROP`, destructive recreation, or setup-time updates that overwrite admin choices.
- Add parameterized server queries for filtered inquiry lists (search inquiry number/name/email/phone, optional date range and status, 25 rows per page) and inquiry detail with its `InquiryItems` and related product information. Keep count and page results consistent.
- Require `currentAdmin()` in every page data request and every status/note mutation. Validate filters, page values, status values, and note length on the server.

## Phase 2 — Inquiries list

- Add an Inquiries entry to the admin navigation and an authenticated `/inquiries` page.
- Show inquiry number, customer/contact summary, date, item count, and status, with links to detail.
- Add search, date-from/date-to, and status filters; retain filters while paging through 25 records per page. Show an empty state and a clear-filters action.
- Use server-rendered, parameterized filtering and pagination; do not load the full inquiry table into the browser.

## Phase 3 — Inquiry detail and follow-up

- Add an authenticated `/inquiries/[id]` detail page with inquiry number/type, received date, customer contact details, customer comments, and item rows (product, SKU, quantity, and available product image/details).
- Provide status selection for the four allowed statuses and an editable private notes field. Save both through an authenticated, same-origin-checked server mutation; preserve the current values and show an error if saving fails.
- Add a `mailto:` Reply by email link addressed to the customer and a `tel:` Call link using the stored contact number. These links open the admin's email or phone app; the admin app does not send messages or initiate calls itself.
- Include a breadcrumb/back link to the filtered inquiry list where practical and confirm every mutation still requires an active admin session.

## Phase 4 — First-party Analytics

- Add a separate, anonymous `dbo.StoreAnalyticsEvents` table in a guarded SQL Server 2016 migration and in `db/setup.sql`. Store only event type, optional category/product ID, and UTC timestamp; never store IP address, user agent, contact details, or customer/account IDs.
- Add `dbo.StoreSearchTerms` in a separate guarded migration and in `db/setup.sql`. Record only submitted searches (never autocomplete keystrokes), normalize whitespace/case, skip inputs that look like an email address or phone number, and store the result flag and UTC timestamp. Do not send terms to GA4.
- Record category views and clicks, product views, inquiry clicks, and searches that return no results. No-result events carry no query text.
- Ignore requests with an active admin session and obvious bot/crawler user agents. Validate event types and entity IDs server-side. Make event requests best-effort so SQL or network failures cannot block or break storefront navigation, rendering, search, or inquiry actions.
- Add an authenticated admin Analytics page with simple tables and CSS bars for today, the last 7 days, and the last 30 days, with boundaries calculated in India time. Show category views/clicks, product views, inquiry clicks, and no-result search counts without personal data.

## Phase 5 — Google Analytics 4 consent

- Read the GA4 measurement ID from `NEXT_PUBLIC_GA_ID`; do not load or initialize GA scripts when it is unset.
- Add a cookie consent banner. Load and initialize GA4 only after the visitor accepts; persist consent using a first-party cookie and do not send analytics before consent.
- Send only aggregate, non-identifying page/event data. Do not send names, emails, phone numbers, inquiry contents, or raw search terms. Do not add a GA package or other dependency.
- Keep the first-party Analytics feature independent from GA consent and ensure consent/script failures never block the store.

## Completion checks after approval

- [x] Review the SQL scripts for SQL Server 2016 compatibility, rerunnability, and absence of destructive statements or changes that reset status/notes.
- [x] Apply `db/admin-inquiries.sql`, `db/store-analytics.sql`, and `db/store-search-analytics.sql` to the requested `(localdb)\MSSQLLocalDB` `FurnitureShop` database.
- [x] Run lint once across both app source trees. It found one synchronous state update in the consent component; that was fixed afterward without a second lint run, per the one-run constraint.
- [x] Do not perform browser testing.

## Implementation record

- Admin inquiries have search, status and date filters, 25-row pagination, item details, the four requested statuses, private notes, and email/phone links. Every admin inquiry page and update requires an active admin session.
- The storefront records only anonymous event type, optional category/product ID, and UTC timestamp. Submitted search terms are kept separately after email/phone filtering; they are not sent to GA4. It ignores active admin sessions and obvious bots; requests are best-effort and never block storefront actions.
- Admin Analytics shows today, 7-day, and 30-day summaries using India-time boundaries, with tables and CSS bars. Submitted search terms are collected only from search-form submission and filtered for email/phone patterns.
- GA4 is conditionally initialized only when `NEXT_PUBLIC_GA_ID` is valid and the visitor accepts. Page and event locations exclude query strings; no names, email addresses, phone numbers, or search terms are sent by this integration.

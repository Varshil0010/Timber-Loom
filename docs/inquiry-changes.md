# Product Inquiry Change Plan

This plan replaces the cart checkout flow described in `docs/plan.md` §6. The existing drawer and localStorage state become an inquiry list; no checkout or payment flow remains.

## Requirements

- Replace every product-card “Add to Cart” action with “Add to Inquiry” and “Inquire Now”. Both actions remain available for sold-out products.
- “Inquire Now” opens a product-specific page showing the selected product and a form for Quantity, Name, Email, Contact Number, and optional Comments.
- “Add to Inquiry” adds or increments a product in the drawer list. Keep different products and their independent quantities in localStorage.
- An “Inquiry” action below the list opens a list inquiry page showing all selected items and a form for Name, Email, Contact Number, and optional Comments. This form has no quantity field.
- Validate required fields and quantity on the server. Preserve entered form values and the inquiry list on failure. Show an inquiry number on success; clear the list only after a successful list inquiry.
- Save single-product and list inquiries in one SQL Server transaction each. Do not reject sold-out products.
- Remove checkout wording and any checkout page. Preserve all existing data and tables.
- Add a repeatable SQL script creating the new tables when absent, and update `db/setup.sql` for new databases.

## Form fields

| Form | Required fields | Optional fields |
|---|---|---|
| Product inquiry | Quantity (integer ≥ 1), Name, Email, Contact Number | Comments |
| Inquiry list | Name, Email, Contact Number | Comments |

Names, email, phone, and comments have bounded lengths. Email and contact number formats are checked server-side. List quantities are also validated server-side.

## Database tables

- `Inquiries`: identity ID, unique inquiry number, inquiry type (`single` or `list`), name, email, contact number, optional comments, created timestamp.
- `InquiryItems`: identity ID, inquiry ID foreign key, product ID foreign key, quantity (positive integer). Each submitted product is stored as a row; one product inquiry has one item.

Both tables are additive. Existing `Orders` and `OrderItems` tables and their rows are preserved.

## Task checklist

- [x] Save this approved plan and link it from `docs/plan.md`, noting it replaces the old cart checkout plan.
- [x] Add rerunnable `Inquiries` and `InquiryItems` table creation to `db/setup.sql` and a standalone safe migration script.
- [x] Add transactional server-side inquiry submission and validation for both inquiry types.
- [x] Add product-specific and inquiry-list pages with the specified fields, product details, validation errors, and success number.
- [x] Update product actions, inquiry drawer, localStorage behavior, and header labels; support sold-out products and retain form/list data on failure.
- [x] Remove checkout wording and any checkout page.
- [x] Run lint and production build; both pass.

## Implementation record

- `db/create-inquiries.sql` ran twice against LocalDB. Both tables exist; the existing 3 orders and 4 order items remain. No inquiry rows were created during setup.
- Lint: passed with no warnings. Production build: passed; `/inquire`, `/inquire/[productId]`, and `/api/inquiries` are present.

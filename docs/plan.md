# FurnitureShop — Home Page Requirements, Design & Task Plan

Status: UPDATED — awaiting approval before Task 1 starts.

> **Customer authentication plan:** [Customer login requirements, database design, setup, and checklist](customer-auth.md). Planning only; implementation needs separate approval.

> **Inquiry flow update:** [Inquiry change plan](inquiry-changes.md) replaces the old cart checkout plan in §6. The drawer is now an inquiry list; no checkout is used.

---

## 1. Scope

A single home page for the **Timber & Loom** furniture e-commerce front end.
Stack: Next.js (App Router), TypeScript, Tailwind CSS.
Products and categories come from SQL Server; all other content from local JSON.
No real payments, no login.

---

## 2. Branding (approved)

| Token            | Value                                      |
|------------------|--------------------------------------------|
| Brand name       | Timber & Loom                              |
| Tagline          | Furniture made for everyday living         |
| Background       | #FAF7F2 (off-white)                        |
| Primary text     | #3E2F23 (deep walnut)                      |
| Accent / CTA     | #C0622E (terracotta)                       |
| Secondary        | #7A8B6F (muted sage)                       |
| Currency / locale| INR, en-IN                                 |
| Images           | Local SVG placeholders                     |
| Typography       | System sans-serif stack; webfont TBD       |

All copy is original. No competitor text, logos, or photos are used.

---

## 3. Data sources

### SQL Server — `FurnitureShop` database

**`Products` table** (assumed columns — verify against actual schema before Task 2):
`id`, `sku`, `slug`, `title`, `categoryId`, `price`, `salePrice` (nullable),
`isNew` (bit), `isBestSeller` (bit), `stock` (int), `imageRef` (nvarchar)

**`Categories` table** (assumed columns):
`id`, `parentId` (nullable), `name`, `slug`, `promoImage` (nvarchar),
`promoTitle` (nvarchar), `promoCta` (nvarchar)

- Accessed server-side only via `mssql` npm package.
- All queries are parameterized — no string interpolation of user or external input.
- Connection details live in `.env.local` (gitignored); `.env.local.example` is committed.

### Local JSON — `src/data/`

| File                  | Contents                                              |
|-----------------------|-------------------------------------------------------|
| `hero-slides.json`    | 3 slides: headline, sub-copy, CTA, desktop/mobile img |
| `testimonials.json`   | Quote, name, role, star rating                        |
| `blogs.json`          | 3 cards: image, category, date, title, excerpt        |
| `site.json`           | Top bar copy, trust badges, FAQ items, footer columns,|
|                       | payment badge labels, newsletter placeholder          |

Components never hard-code product, category, or content data.

---

## 4. Page structure (top → bottom)

### 4.1 Top bar
- Three columns: phone number + hours | free-shipping message | brand tagline/slogan.
- Terracotta background, white text.
- Desktop: single row. Mobile: stacked, smaller font, still visible (not hidden).

### 4.2 Header
- Logo (SVG mark + "Timber & Loom" wordmark) links to `/`.
- Centred search bar (decorative — no backend search).
- Right icons: Delivery/Track, Wishlist (with 0 badge), Account, Cart (with item count
  badge opening the cart drawer).
- Below 768 px: hamburger left, logo centre, cart icon right; search bar drops to its
  own row beneath the logo row.

### 4.3 Navigation / mega menu
Menu items: **New Launch · Living Room · Bedroom · Dining & Kitchen · Office · Outdoor ·
Entryway · Decor · Mirrors · Lighting · Sale · Blogs · Gift Registry**

- Items with subcategories show a chevron.
- **Desktop**: hover OR focus opens a full-width drop-down panel containing:
  - 3 columns of subcategory links (bold group headings + nested items).
  - A promo tile on the right: image, title, CTA link.
  - Escape key closes; clicking outside closes.
- **Mobile**: hamburger opens a slide-in left panel; each parent item is an accordion
  (aria-expanded); no promo tile on mobile.
- "Sale" label styled in accent color.
- "Blogs" and "Gift Registry" are plain links to `#`.

### 4.4 Hero slider
- 3 slides; each has a desktop image and a separate mobile image (`<picture>`).
- Overlay text: headline (h1 on first slide, aria-label on others), sub-copy, CTA button.
- Controls: prev/next arrows, dot indicators, pause/play button.
- Autoplay every 5 s; pauses on hover, focus, or when pause button pressed.
- Touch swipe (left/right); arrow-key navigation when slider is focused.
- `aria-live="polite"` announces slide changes to screen readers.
- Respects `prefers-reduced-motion` (disables autoplay and CSS transitions).

### 4.5 Seasonal sale section
- Dark green / rich background panel (matches screenshot tone).
- Section label (e.g. "Festive Edit"), large sale headline, sub-copy, "Shop the Sale →"
  CTA.
- Trust badges row below: 🔒 Private Inquiries · 🚚 Free Shipping · 📦 White Glove
  Delivery · ⭐ Top-Rated Items (icons + labels).
- 4 featured product cards (data from SQL Server, flagged `isFeatured` or top 4 on sale).

### 4.6 Curated collection
- Section heading + 4 product cards.

### 4.7 Top categories
- 12 tiles in a grid: image, label, link.
- Responsive: 2 cols @ 375px · 4 cols @ 768px · 6 cols @ 1440px.

### 4.8 Collection banner
- Full-width promotional banner with background image, headline, sub-copy, CTA.

### 4.9 Best Sellers
- Section heading + 8 product cards (badge "Best Seller").

### 4.10 New Arrivals
- Section heading + 8 product cards (badge "New").

### 4.11 Customer stories
- Heading + testimonial cards (star rating, quote, name, role).

### 4.12 Furniture-set banners
- 4 equal-width banners for Living Room Set, Bedroom Set, Dining Set, Office Set.
- Each: background image, set name, CTA.

### 4.13 Top Picks
- Section heading + 6 product cards.

### 4.14 Instagram grid + blog cards
- 8 Instagram-style image tiles linking to `#`.
- Then 3 blog preview cards: image, category tag, date, title, excerpt, "Read More" link.

### 4.15 Service badges
- Icon + heading + short description for: Free Shipping · Secure Payment · Easy Returns
  · 24/7 Support.

### 4.16 FAQ accordion
- 6–8 questions; one open at a time; aria-expanded on each trigger button.

### 4.17 Footer
- Brand blurb + social icons.
- Link columns: Shop · Company · Support.
- Newsletter form (no submission — demo only).
- Payment badges: Visa, Mastercard, Amex, PayPal, Apple Pay (styled SVG marks).
- Copyright line.

---

## 5. Product card — reusable component

| Element          | Detail                                                        |
|------------------|---------------------------------------------------------------|
| Image            | Local SVG placeholder; descriptive `alt` text                |
| Badge overlay    | Priority: Sold Out > Sale > New > Best Seller                 |
| Title            | Linked to `#` (no PDP yet)                                   |
| SKU              | Visible, small secondary style                               |
| Pricing          | Strike-through original + sale price; or single price        |
| Currency         | INR via `Intl.NumberFormat('en-IN', { style:'currency', currency:'INR' })` |
| Inquiry actions  | “Add to Inquiry” opens the inquiry list; “Inquire Now” opens the product form. Both stay active for sold-out products. |

---

## 6. Inquiry list

The approved replacement flow and database requirements are in [docs/inquiry-changes.md](inquiry-changes.md). The existing drawer and localStorage state hold inquiry products and quantities. The “Inquiry” action opens the multi-product inquiry form; there is no checkout flow.

---

## 7. Accessibility

- Semantic landmarks: `<header>`, `<nav>`, `<main>`, `<footer>`.
- One `<h1>` (hero first slide); section headings in descending order.
- All images have meaningful `alt`; decorative images use `alt=""`.
- All interactive elements keyboard-reachable with visible focus rings.
- Mega menu: roving tabindex or standard tab order + Escape to close.
- Slider: `role="region"`, `aria-label`, `aria-live="polite"` on live region.
- Cart drawer: `role="dialog"`, `aria-modal="true"`, focus trap.
- FAQ: `<button aria-expanded>` toggles `<div>` with matching `id`.
- Tap targets ≥ 44 × 44 px.
- `prefers-reduced-motion`: disable autoplay, reduce transitions.

---

## 8. Environment variables (`.env.local`)

```
MSSQL_HOST=
MSSQL_PORT=1433
MSSQL_DATABASE=FurnitureShop
MSSQL_USER=
MSSQL_PASSWORD=
MSSQL_ENCRYPT=true
MSSQL_TRUST_SERVER_CERT=false
```

`.env.local` is listed in `.gitignore`. `.env.local.example` is committed with the
key names and empty values.

---

## 9. Folder structure

```
src/
  app/
    layout.tsx          # CartProvider, metadata, fonts
    page.tsx            # home page (async Server Component — calls DB)
    globals.css
  components/
    layout/             # TopBar, Header, MegaMenu, MobileMenu, Footer
    home/               # HeroSlider, SeasonalSale, TrustBadges,
                        # CuratedCollection, CategoryTiles, CollectionBanner,
                        # ProductSection, Testimonials, SetBanners,
                        # InstagramGrid, BlogCards, ServiceBadges, FaqAccordion
    product/            # ProductCard
    cart/               # CartContext.tsx, CartDrawer.tsx
  data/                 # hero-slides.json, testimonials.json, blogs.json, site.json
  lib/
    db.ts               # mssql pool — server-only (no 'use client' ever in this file)
    queries/
      products.ts       # getProductsBySection(), getFeaturedProducts(), etc.
      categories.ts     # getCategoryTree()
    types.ts            # Product, Category, CartItem, Slide, etc.
    format.ts           # formatINR(), formatDate()
public/
  images/               # local SVG placeholders
.env.local              # gitignored
.env.local.example      # committed — key names, empty values
docs/
  plan.md               # this file
  screenshots/          # reference images — layout/spacing only
```

---

## 10. Task plan (one task → review → next)

| # | Task | Key deliverables |
|---|------|-----------------|
| 1 | **Scaffold** | `create-next-app`, TypeScript, Tailwind, palette tokens in `tailwind.config`, base `layout.tsx`, `globals.css`, `.env.local.example`, `.gitignore` entry, placeholder SVG logo. Lint + build green. |
| 2 | **Data layer** | `db.ts` (mssql pool), `lib/queries/products.ts`, `lib/queries/categories.ts`, `lib/types.ts`, `lib/format.ts`, all JSON data files. No UI. |
| 3 | **Top bar + header** | `TopBar`, `Header` (logo, search, icons) — desktop and mobile layouts; no menu logic yet. |
| 4 | **Navigation** | `MegaMenu` (desktop hover/focus, keyboard, Escape) + `MobileMenu` (hamburger, slide-in, accordions) driven by `getCategoryTree()`. |
| 5 | **Hero slider** | `HeroSlider`: 3 slides, desktop/mobile images, autoplay, pause, prev/next, dots, swipe, aria-live, reduced-motion. |
| 6 | **Cart** | `CartContext`, `CartDrawer`, `ProductCard` (card ships here). Add-to-Cart updates count + subtotal. localStorage persistence. |
| 7 | **Seasonal sale section** | `SeasonalSale` + `TrustBadges` + 4 featured product cards from DB. |
| 8 | **Curated collection + categories + collection banner** | `CuratedCollection` (4 cards), `CategoryTiles` (12 tiles), `CollectionBanner`. |
| 9 | **Best Sellers + New Arrivals** | Two `ProductSection` instances, 8 cards each, data from DB. |
| 10 | **Customer stories + set banners** | `Testimonials`, `SetBanners` (4 panels). |
| 11 | **Top Picks + Instagram + blogs** | `TopPicks` (6 cards), `InstagramGrid` (8 tiles), `BlogCards` (3 cards). |
| 12 | **Footer zone** | `ServiceBadges`, `FaqAccordion`, `Footer` (links, newsletter, payment badges, copyright). |
| 13 | **Polish** | Responsive pass at 375/768/1440, accessibility audit, console error check, final lint + build. |

---

## 11. Open questions — RESOLVED

| # | Question | Answer |
|---|----------|--------|
| 1 | Screenshots | Added to `docs/screenshots/`; use for layout/spacing only |
| 2 | Branding | "Timber & Loom" approved; palette above approved |
| 3 | Currency | INR, en-IN |
| 4 | SKU on card | Yes, show it |
| 5 | Cart persistence | localStorage |
| 6 | Placeholder images | Local SVGs |
| 7 | Blogs / Gift Registry links | `#` for now |
| 8 | Products / categories data source | SQL Server (`FurnitureShop` DB) via `mssql` |

## 12. Remaining questions (non-blocking but confirm when possible)

1. **Actual DB schema** — column names for `Products` and `Categories` will be confirmed
   in Task 2 before writing any queries. If the schema differs from the assumptions in
   §3, the query layer will be adjusted then.
2. **Webfont** — system stack used until a webfont is chosen.
3. **`isFeatured` flag** — the seasonal sale section needs 4 "featured" products. If no
   such column exists, we'll use the top 4 sale items ordered by discount. Confirm
   preferred logic.
4. **Category promo tiles** — the mega-menu promo image and CTA: should these come from
   the DB (`Categories` table) or from a JSON file? Currently planned as DB columns;
   flag if that's not the case.

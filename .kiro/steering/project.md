# Project: FurnitureShop

## Overview
FurnitureShop is a furniture and home decor e-commerce front end with its own branding.
Brand name: **Timber & Loom**. Tagline: "Furniture made for everyday living."

## Stack
- Next.js (App Router), TypeScript, Tailwind CSS
- **Products and categories**: SQL Server (`FurnitureShop` database, tables `Products`
  and `Categories`). Accessed via the `mssql` npm package in server-side code only
  (Server Components and Route Handlers). Parameterized queries only.
- **Other home page content** (hero slides, testimonials, blogs, site config, trust
  badges, FAQ): local JSON files under `src/data/`.
- No real payments, no login, no real backend beyond SQL Server.

## Conventions
- Mobile-first and responsive (375px, 768px, 1440px)
- Accessible: alt text, keyboard navigation, visible focus rings, correct semantics
- Reusable components; no hard-coded product or category data inside components
- Original branding and content; local SVG placeholders until real images are provided
- Prices in INR, formatted with `en-IN` locale

## Environment & secrets
- DB connection string and credentials in `.env.local` only — never in source code
- `.env.local` is in `.gitignore`
- Provide `.env.local.example` with placeholder values so other developers know what
  variables are required

## Working Rules
- Build one task at a time and wait for review before starting the next
- Keep changes scoped to the task; no unrequested features or refactors
- Run `npm run lint` and `npm run build` after each task; report any warnings
- No destructive commands unless explicitly asked
- Keep secrets in environment variables, never in code
- Do not open screenshots unless a task requires it; open only one at a time

## Folder structure
```
src/
  app/
    layout.tsx          # CartProvider, metadata, fonts
    page.tsx            # home page assembly (Server Component)
    globals.css
  components/
    layout/             # TopBar, Header, MegaMenu, MobileMenu, Footer
    home/               # HeroSlider, SeasonalSale, TrustBadges, CuratedCollection,
                        # CategoryTiles, CollectionBanner, ProductSection,
                        # Testimonials, SetBanners, InstagramGrid, BlogCards,
                        # ServiceBadges, FaqAccordion
    product/            # ProductCard
    cart/               # CartDrawer, CartContext (client)
  data/                 # hero-slides.json, testimonials.json, blogs.json, site.json
  lib/
    db.ts               # mssql connection pool (server-only)
    queries/            # parameterized query functions (server-only)
    types.ts            # shared TypeScript types
    format.ts           # currency / date helpers
public/
  images/               # local SVG placeholders
.env.local              # DB credentials (gitignored)
.env.local.example      # placeholder variable names (committed)
docs/
  plan.md               # requirements, design, task list
  screenshots/          # reference images (layout/spacing only)
```

## Commands
```
npm run dev     # development server
npm run build   # production build
npm run lint    # ESLint
```

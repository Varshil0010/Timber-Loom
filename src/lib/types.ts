// ─────────────────────────────────────────────────────────────────────────────
// Shared TypeScript types — matches the db/setup.sql schema exactly.
// ─────────────────────────────────────────────────────────────────────────────

// ── Database row shapes ───────────────────────────────────────────────────────

export interface CategoryRow {
  id: number;
  parentId: number | null;
  name: string;
  slug: string;
  sortOrder: number;
  isVisible: boolean;
}

export interface ProductRow {
  id: number;
  categoryId: number;
  sku: string;
  slug: string;
  title: string;
  productType: string;
  brand: string;
  color: string;
  price: number;
  salePrice: number | null;
  stock: number;
  isNew: boolean;
  isBestSeller: boolean;
  imageRef: string;
  description: string | null;
  isActive?: boolean;
}

// ── Derived / UI types ────────────────────────────────────────────────────────

export type BadgeType = 'Sold Out' | 'Sale' | 'New' | 'Best Seller' | null;

/** Fully resolved product ready for the ProductCard component */
export interface Product extends ProductRow {
  badge: BadgeType;
  categorySlug: string;
  categoryName?: string;
  imageRefs?: string[];
}

/** A single subcategory link inside a mega-menu column */
export interface SubCategory {
  name: string;
  slug: string;
  isBold?: boolean; // section heading within column
}

/** A single column of subcategory links in the mega-menu panel */
export interface MenuColumn {
  items: SubCategory[];
}

/** Promo tile shown on the right side of the mega-menu panel */
export interface PromoTile {
  image: string;
  imageAlt: string;
  title: string;
  cta: string;
  href: string;
}

/** Top-level navigation item (may have a mega-menu panel or be a plain link) */
export interface NavItem {
  label: string;
  slug: string;
  href: string;
  hasMenu: boolean;
  columns?: MenuColumn[];
  promo?: PromoTile;
  isAccent?: boolean; // Sale — rendered in accent colour
}

// ── JSON content types ────────────────────────────────────────────────────────

export interface HeroSlide {
  id: number;
  headline: string;
  subCopy: string;
  cta: string;
  ctaHref: string;
  desktopImage: string;
  desktopImageAlt: string;
  mobileImage: string;
  mobileImageAlt: string;
  imageWidth: number;
  imageHeight: number;
  objectPosition: { x: number; y: number };
  hotspots: Array<{ label: string; href: string; x: number; y: number; labelSide: 'left' | 'right' }>;
}

export interface Testimonial {
  id: number;
  quote: string;
  name: string;
  role: string;
  rating: number; // 1–5
  avatar: string;
}

export interface BlogCard {
  id: number;
  image: string;
  imageAlt: string;
  category: string;
  date: string; // ISO 8601
  title: string;
  excerpt: string;
  href: string;
}

export interface TrustBadge {
  icon: string; // emoji or SVG id
  heading: string;
  body: string;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
}

export interface FooterColumn {
  heading: string;
  links: { label: string; href: string }[];
}

export interface SiteConfig {
  topBar: { phone: string; hours: string; freeShipping: string; tagline: string };
  trustBadges: TrustBadge[];
  faq: FaqItem[];
  footerColumns: FooterColumn[];
  paymentMethods: string[];
  instagramHandle: string;
  copyrightName: string;
  copyrightYear: number;
  footerBlurb: string;
  socialLinks: { label: string; href: string }[];
  newsletter: { heading: string; placeholder: string; note: string };
  serviceBadges: TrustBadge[];
}

// ── Promotional section content (src/data/promotions.json) ───────────────────

export interface SeasonalSaleConfig {
  eyebrow: string;
  headline: string;
  subCopy: string;
  cta: string;
  ctaHref: string;
}

export interface CollectionBanner {
  image: string;
  imageAlt: string;
  eyebrow: string;
  headline: string;
  subCopy: string;
  cta: string;
  ctaHref: string;
}

export interface SetBanner {
  id: number;
  name: string;
  cta: string;
  href: string;
  image: string;
  imageAlt: string;
}

export interface PromotionsConfig {
  seasonalSale: SeasonalSaleConfig;
  collectionBanner: CollectionBanner;
  setBanners: SetBanner[];
}

// ── Other JSON content ────────────────────────────────────────────────────────

/** One tile in the Top Categories grid */
export interface CategoryTile {
  name: string;
  href: string;
  image: string;
  imageAlt: string;
}

/** One tile in the Instagram-style grid */
export interface InstagramTile {
  id: number;
  image: string;
  imageAlt: string;
  href: string;
}

// ── Cart ──────────────────────────────────────────────────────────────────────

export interface CartItem {
  productId: number;
  slug?: string;
  sku: string;
  title: string;
  imageRef: string;
  unitPrice: number; // effective price (salePrice ?? price)
  quantity: number;
}

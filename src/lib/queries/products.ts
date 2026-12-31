/**
 * Product query functions.
 *
 * All functions share the same signature whether the data comes from SQL Server
 * or the JSON fallback, so switching to SQL is a change inside this file only.
 *
 * SQL path  : enabled when DB_AVAILABLE=true in .env.local (requires
 *             msnodesqlv8 native bindings — see src/lib/db.ts). If the SQL
 *             read fails for any reason (bindings missing, server down),
 *             every function transparently falls back to JSON data.
 * JSON path : default; combines products.json with the approved sample plan
 *             and product-category extras.
 */
import 'server-only';
import { cache } from 'react';
import { DB_AVAILABLE, getPool } from '@/lib/db';
import { fallbackProductRows, getFallbackCategorySlugs } from '@/lib/sample-products';
import type { Product, ProductRow, BadgeType } from '@/lib/types';

// ── JSON fallback ─────────────────────────────────────────────────────────────
// Import is resolved at build time; Next.js bundles JSON in the server chunk.
import rawCategories from '@/data/categories.json';

const slugById = new Map<number, string>(
  (rawCategories as Array<{ id: number; slug: string }>).map(c => [c.id, c.slug])
);
const nameById = new Map<number, string>(
  (rawCategories as Array<{ id: number; name: string }>).map(c => [c.id, c.name])
);
const categoryNameBySlug = new Map<string, string>();
for (const category of rawCategories as Array<{ name: string; slug: string; columns?: Array<{ items: Array<{ name: string; slug: string }> }> }>) {
  categoryNameBySlug.set(category.slug, category.name);
  for (const column of category.columns ?? []) {
    for (const subcategory of column.items) categoryNameBySlug.set(subcategory.slug, subcategory.name);
  }
}
const rootCategorySlugs = new Set(slugById.values());

function mostSpecificFallbackCategory(product: ProductRow): string {
  return getFallbackCategorySlugs(product).find(slug => !rootCategorySlugs.has(slug) &&
    slug !== 'price-drops' && slug !== 'new-arrivals' && slug !== 'clearance') ?? slugById.get(product.categoryId) ?? '';
}

function resolveBadge(p: ProductRow): BadgeType {
  if (p.stock === 0) return 'Sold Out';
  if (p.salePrice !== null) return 'Sale';
  if (p.isNew) return 'New';
  if (p.isBestSeller) return 'Best Seller';
  return null;
}

export function toProduct(row: ProductRow, categoryOverride?: string): Product {
  const aliases = row as ProductRow & { categorySlug?: string; categoryName?: string; galleryImageRefs?: string };
  const galleryImages = typeof aliases.galleryImageRefs === 'string' ? aliases.galleryImageRefs.split('|').filter(Boolean) : [];
  const categorySlug = categoryOverride ?? aliases.categorySlug ?? slugById.get(row.categoryId) ?? '';
  return {
    ...row,
    badge: resolveBadge(row),
    categorySlug,
    categoryName: aliases.categoryName ?? categoryNameBySlug.get(categorySlug) ?? nameById.get(row.categoryId) ?? '',
    imageRefs: [row.imageRef, ...galleryImages.filter(imageRef => imageRef !== row.imageRef)],
  };
}

// All products from JSON
const allProducts: Product[] = fallbackProductRows.filter(product => product.isActive !== false).map(row => toProduct(row));
const sqlRequired = process.env.ADMIN_MANAGED_PRODUCTS === 'true';

// ── SQL helpers (used only when DB_AVAILABLE=true) ────────────────────────────

async function queryProducts(sql: string, params: Record<string, unknown> = {}): Promise<Product[]> {
  const pool = await getPool();
  if (!pool) return [];
  const req = pool.request();
  for (const [key, val] of Object.entries(params)) req.input(key, val);
  const result = await req.query(sql);
  return (result.recordset as ProductRow[]).map(row => toProduct(row));
}

/**
 * Runs `sql` against SQL Server when enabled; falls back to `jsonFallback`
 * whenever the DB path is disabled or throws (native bindings unavailable,
 * server unreachable, schema drift…). The build must never fail because of
 * an unreachable database.
 */
async function withDb(sql: string, params: Record<string, unknown>, jsonFallback: () => Product[]): Promise<Product[]> {
  if (DB_AVAILABLE) {
    return queryProducts(sql, params);
  }
  if (sqlRequired) throw new Error('SQL Server is required while admin-managed products are enabled.');
  return jsonFallback();
}

// ── Public API ────────────────────────────────────────────────────────────────

const byDiscountDesc = (a: Product, b: Product) =>
  (b.price - b.salePrice!) / b.price - (a.price - a.salePrice!) / a.price;

const saleItemsInStock = () => allProducts.filter(p => p.salePrice !== null && p.stock > 0);

/**
 * Top 10 products by discount percentage — used in the Seasonal Sale section.
 * SQL: filtered to items with salePrice, ordered by (price - salePrice)/price DESC.
 */
export const getFeaturedProducts = cache(async (): Promise<Product[]> =>
  withDb(
    `
      SELECT TOP 10 p.*, c.slug AS categorySlug
      FROM   Products p
      JOIN   Categories c ON p.categoryId = c.id
      WHERE  p.isActive = 1 AND p.salePrice IS NOT NULL AND p.stock > 0
      ORDER  BY (CAST(p.price - p.salePrice AS FLOAT) / p.price) DESC
    `,
    {},
    () => saleItemsInStock().sort(byDiscountDesc).slice(0, 10)
  )
);

/**
 * Best-selling products — used in the Best Sellers section (8 cards).
 */
export const getBestSellers = cache(async (limit = 8): Promise<Product[]> =>
  withDb(
    `
      SELECT TOP (@limit) p.*, c.slug AS categorySlug
      FROM   Products p
      JOIN   Categories c ON p.categoryId = c.id
      WHERE  p.isActive = 1 AND p.isBestSeller = 1
      ORDER  BY p.id
    `,
    { limit },
    () => allProducts.filter(p => p.isBestSeller).slice(0, limit)
  )
);

/**
 * New arrivals — used in the New Arrivals section (8 cards).
 */
export const getNewArrivals = cache(async (limit = 8): Promise<Product[]> =>
  withDb(
    `
      SELECT TOP (@limit) p.*, c.slug AS categorySlug
      FROM   Products p
      JOIN   Categories c ON p.categoryId = c.id
      WHERE  p.isActive = 1 AND p.isNew = 1
      ORDER  BY p.id DESC
    `,
    { limit },
    () => allProducts.filter(p => p.isNew).slice(0, limit)
  )
);

/**
 * Curated collection — 4 best-sellers with the deepest discounts.
 */
export const getCuratedProducts = cache(async (): Promise<Product[]> =>
  withDb(
    `
      SELECT TOP 4 p.*, c.slug AS categorySlug
      FROM   Products p
      JOIN   Categories c ON p.categoryId = c.id
      WHERE  p.isActive = 1 AND p.isBestSeller = 1 AND p.salePrice IS NOT NULL
      ORDER  BY (CAST(p.price - p.salePrice AS FLOAT) / p.price) DESC
    `,
    {},
    () =>
      allProducts
        .filter(p => p.isBestSeller && p.salePrice !== null)
        .sort(byDiscountDesc)
        .slice(0, 4)
  )
);

/**
 * Top Picks — 6 products (mix of new + bestseller), in stock only.
 */
export const getTopPicks = cache(async (): Promise<Product[]> =>
  withDb(
    `
      SELECT TOP 6 p.*, c.slug AS categorySlug
      FROM   Products p
      JOIN   Categories c ON p.categoryId = c.id
      WHERE  p.isActive = 1 AND (p.isNew = 1 OR p.isBestSeller = 1) AND p.stock > 0
      ORDER  BY p.id
    `,
    {},
    () => allProducts.filter(p => (p.isNew || p.isBestSeller) && p.stock > 0).slice(0, 6)
  )
);

/** Product detail for the single-product inquiry form. */
export const getProductById = cache(async (productId: number): Promise<Product | null> => {
  const rows = await withDb(
    `
      SELECT p.*, c.slug AS categorySlug,
        STUFF((SELECT N'|' + pi.imagePath FROM dbo.ProductImages pi WHERE pi.productId=p.id ORDER BY pi.sortOrder,pi.imagePath FOR XML PATH(''),TYPE).value('.', 'NVARCHAR(MAX)'),1,1,'') AS galleryImageRefs
      FROM Products p
      JOIN Categories c ON p.categoryId = c.id
      WHERE p.id = @productId AND p.isActive = 1
    `,
    { productId },
    () => allProducts.filter(product => product.id === productId)
  );
  return rows[0] ?? null;
});

/** Active product detail resolved by its public URL slug. */
export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const rows = await withDb(
    `
      SELECT p.*,
        STUFF((SELECT N'|' + pi.imagePath FROM dbo.ProductImages pi WHERE pi.productId=p.id ORDER BY pi.sortOrder,pi.imagePath FOR XML PATH(''),TYPE).value('.', 'NVARCHAR(MAX)'),1,1,'') AS galleryImageRefs,
        COALESCE((
          SELECT TOP 1 sc.slug
          FROM ProductCategories pc
          JOIN Categories sc ON sc.id = pc.categoryId
          WHERE pc.productId = p.id AND pc.isActive = 1
            AND pc.categoryId <> p.categoryId AND sc.parentId IS NOT NULL
          ORDER BY sc.sortOrder, sc.id
        ), c.slug) AS categorySlug,
        COALESCE((
          SELECT TOP 1 sc.name
          FROM ProductCategories pc
          JOIN Categories sc ON sc.id = pc.categoryId
          WHERE pc.productId = p.id AND pc.isActive = 1
            AND pc.categoryId <> p.categoryId AND sc.parentId IS NOT NULL
          ORDER BY sc.sortOrder, sc.id
        ), c.name) AS categoryName
      FROM Products p
      JOIN Categories c ON p.categoryId = c.id
      WHERE p.slug = @slug AND p.isActive = 1
    `,
    { slug },
    () => allProducts.filter(product => product.slug === slug).map(product => toProduct(product, mostSpecificFallbackCategory(product)))
  );
  return rows[0] ?? null;
});

/** Related active products: main category first, then its extra-category links. */
export const getRelatedProducts = cache(async (product: Product, limit = 4): Promise<Product[]> =>
  withDb(
    `
      SELECT TOP (@limit) p.*, c.slug AS categorySlug
      FROM Products p
      JOIN Categories c ON p.categoryId = c.id
      WHERE p.isActive = 1
        AND p.id <> @productId
        AND (
          p.categoryId = @categoryId
          OR EXISTS (
            SELECT 1
            FROM ProductCategories currentMembership
            JOIN Categories subcategory ON subcategory.id = currentMembership.categoryId
            JOIN ProductCategories relatedMembership
              ON relatedMembership.categoryId = currentMembership.categoryId
             AND relatedMembership.productId = p.id
             AND relatedMembership.isActive = 1
            WHERE currentMembership.productId = @productId
              AND currentMembership.isActive = 1
              AND subcategory.parentId IS NOT NULL
              AND subcategory.slug NOT IN ('price-drops', 'new-arrivals', 'clearance')
          )
        )
      ORDER BY CASE WHEN EXISTS (
        SELECT 1
        FROM ProductCategories currentMembership
        JOIN Categories subcategory ON subcategory.id = currentMembership.categoryId
        JOIN ProductCategories relatedMembership
          ON relatedMembership.categoryId = currentMembership.categoryId
         AND relatedMembership.productId = p.id
         AND relatedMembership.isActive = 1
        WHERE currentMembership.productId = @productId
          AND currentMembership.isActive = 1
          AND subcategory.parentId IS NOT NULL
          AND subcategory.slug NOT IN ('price-drops', 'new-arrivals', 'clearance')
      ) THEN 0 ELSE 1 END, p.id
    `,
    { limit, productId: product.id, categoryId: product.categoryId },
    () => {
      const productSubcategories = getFallbackCategorySlugs(product).filter(slug =>
        !rootCategorySlugs.has(slug) && slug !== 'price-drops' && slug !== 'new-arrivals' && slug !== 'clearance'
      );
      return allProducts
      .filter(candidate => candidate.id !== product.id && (
        candidate.categoryId === product.categoryId ||
        getFallbackCategorySlugs(candidate).some(slug => productSubcategories.includes(slug))
      ))
      .sort((a, b) => {
        const aSameSubcategory = getFallbackCategorySlugs(a).some(slug => productSubcategories.includes(slug));
        const bSameSubcategory = getFallbackCategorySlugs(b).some(slug => productSubcategories.includes(slug));
        return Number(!aSameSubcategory) - Number(!bSameSubcategory) || a.id - b.id;
      })
      .slice(0, limit)
    }
  )
);

/**
 * Products by category slug — exported for future category pages.
 */
export const getProductsByCategory = cache(
  async (categorySlug: string, limit = 20): Promise<Product[]> =>
    withDb(
      `
        SELECT TOP (@limit) p.*, c.slug AS categorySlug
        FROM   Products p
        JOIN   Categories c ON p.categoryId = c.id
        WHERE  p.isActive = 1 AND c.slug = @slug
        ORDER  BY p.id
      `,
      { limit, slug: categorySlug },
      () => fallbackProductRows
        .filter(product => product.isActive !== false && getFallbackCategorySlugs(product).includes(categorySlug))
        .map(row => toProduct(row))
        .slice(0, limit)
    )
);

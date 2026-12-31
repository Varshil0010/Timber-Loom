import 'server-only';
import { getPool } from '@/lib/db';
import { hiddenAdminCategorySlugs } from '@/lib/admin-category-visibility';

export { hiddenAdminCategorySlugs } from '@/lib/admin-category-visibility';

export interface AdminHomeCategory {
  id: number;
  name: string;
  slug: string;
  showOnHome: boolean;
  homeImageRef: string | null;
  productCount: number;
  subcategoryCount: number;
}

export async function getAdminCategoryBySlug(slug: string): Promise<AdminHomeCategory | null> {
  if (hiddenAdminCategorySlugs.has(slug)) return null;
  const pool = await getPool();
  const result = await pool.request().input('slug', slug).query(`
    SELECT c.id,c.name,c.slug,c.showOnHome,c.homeImageRef,
      (SELECT COUNT_BIG(DISTINCT p.id)
       FROM dbo.Products p LEFT JOIN dbo.ProductCategories pc ON pc.productId=p.id AND pc.isActive=1
       WHERE p.categoryId=c.id OR pc.categoryId=c.id) AS productCount,
      (SELECT COUNT_BIG(*) FROM dbo.Categories child WHERE child.parentId=c.id) AS subcategoryCount
    FROM dbo.Categories c WHERE c.parentId IS NULL AND c.slug=@slug
  `);
  const row = result.recordset[0] as Record<string, unknown> | undefined;
  return row ? {
    id: Number(row.id), name: String(row.name), slug: String(row.slug), showOnHome: Boolean(row.showOnHome),
    homeImageRef: typeof row.homeImageRef === 'string' ? row.homeImageRef : null,
    productCount: Number(row.productCount), subcategoryCount: Number(row.subcategoryCount),
  } : null;
}

export interface AdminSubcategory { id: number; name: string; slug: string; productCount: number }

export async function getAdminSubcategories(parentId: number): Promise<AdminSubcategory[]> {
  const result = await (await getPool()).request().input('parentId', parentId).query(`
    SELECT c.id,c.name,c.slug,
      (SELECT COUNT_BIG(DISTINCT p.id)
       FROM dbo.Products p
       WHERE p.categoryId=c.id OR EXISTS (
         SELECT 1 FROM dbo.ProductCategories pc WHERE pc.productId=p.id AND pc.categoryId=c.id AND pc.isActive=1
       )) AS productCount
    FROM dbo.Categories c WHERE c.parentId=@parentId ORDER BY c.sortOrder,c.id
  `);
  return result.recordset.map(raw => {
    const row = raw as Record<string, unknown>;
    return { id: Number(row.id), name: String(row.name), slug: String(row.slug), productCount: Number(row.productCount) };
  });
}

export async function getAdminSubcategoryBySlug(parentId: number, slug: string): Promise<AdminSubcategory | null> {
  const result = await (await getPool()).request().input('parentId', parentId).input('slug', slug).query(`
    SELECT c.id,c.name,c.slug,
      (SELECT COUNT_BIG(DISTINCT p.id)
       FROM dbo.Products p
       WHERE p.categoryId=c.id OR EXISTS (
         SELECT 1 FROM dbo.ProductCategories pc WHERE pc.productId=p.id AND pc.categoryId=c.id AND pc.isActive=1
       )) AS productCount
    FROM dbo.Categories c WHERE c.parentId=@parentId AND c.slug=@slug
  `);
  const row = result.recordset[0] as Record<string, unknown> | undefined;
  return row ? { id: Number(row.id), name: String(row.name), slug: String(row.slug), productCount: Number(row.productCount) } : null;
}

export interface RecentProduct {
  id: number;
  title: string;
  sku: string;
  categoryName: string;
  price: number;
  stock: number;
  isActive: boolean;
  createdAt: Date;
}

export async function getAdminDashboardData() {
  const pool = await getPool();
  const [statsResult, categoriesResult, recentResult] = await Promise.all([
    pool.request().query(`
      SELECT COUNT_BIG(*) AS totalProducts,
        COALESCE(SUM(CASE WHEN isActive=1 THEN CONVERT(BIGINT,1) ELSE 0 END),0) AS activeProducts,
        COALESCE(SUM(CASE WHEN isActive=0 THEN CONVERT(BIGINT,1) ELSE 0 END),0) AS hiddenProducts,
        COALESCE(SUM(CASE WHEN isActive=1 AND stock < 5 THEN CONVERT(BIGINT,1) ELSE 0 END),0) AS lowStockProducts,
        MAX(createdAt) AS latestProductAt
      FROM dbo.Products
    `),
    pool.request().query(`
      SELECT c.id,c.name,c.slug,c.showOnHome,c.homeImageRef,
        (SELECT COUNT_BIG(DISTINCT p.id)
         FROM dbo.Products p
         LEFT JOIN dbo.ProductCategories pc ON pc.productId=p.id AND pc.isActive=1
         WHERE p.categoryId=c.id OR pc.categoryId=c.id) AS productCount,
        (SELECT COUNT_BIG(*) FROM dbo.Categories child WHERE child.parentId=c.id) AS subcategoryCount
      FROM dbo.Categories c
      WHERE c.parentId IS NULL
      ORDER BY c.sortOrder,c.id
    `),
    pool.request().query(`
      SELECT TOP (4) p.id,p.title,p.sku,c.name AS categoryName,p.price,p.stock,p.isActive,p.createdAt
      FROM dbo.Products p
      JOIN dbo.Categories c ON c.id=p.categoryId
      ORDER BY p.createdAt DESC,p.id DESC
    `),
  ]);

  const stats = statsResult.recordset[0] as Record<string, unknown>;
  const categories = categoriesResult.recordset.map(raw => {
    const row = raw as Record<string, unknown>;
    return {
      id: Number(row.id), name: String(row.name), slug: String(row.slug),
      showOnHome: Boolean(row.showOnHome),
      homeImageRef: typeof row.homeImageRef === 'string' ? row.homeImageRef : null,
      productCount: Number(row.productCount), subcategoryCount: Number(row.subcategoryCount),
    } satisfies AdminHomeCategory;
  });
  const recentProducts = recentResult.recordset.map(raw => {
    const row = raw as Record<string, unknown>;
    const createdAt = row.createdAt instanceof Date ? row.createdAt : new Date(row.createdAt as string | number);
    return {
      id: Number(row.id), title: String(row.title), sku: String(row.sku), categoryName: String(row.categoryName),
      price: Number(row.price), stock: Number(row.stock), isActive: Boolean(row.isActive), createdAt,
    } satisfies RecentProduct;
  });

  const latestProductAt = stats.latestProductAt instanceof Date
    ? stats.latestProductAt
    : stats.latestProductAt ? new Date(stats.latestProductAt as string | number) : null;
  return {
    stats: {
      totalProducts: Number(stats.totalProducts), activeProducts: Number(stats.activeProducts),
      hiddenProducts: Number(stats.hiddenProducts), lowStockProducts: Number(stats.lowStockProducts),
      latestProductAt,
      homeCategories: categories.filter(category => category.showOnHome).length,
      totalCategories: categories.length,
    },
    categories,
    recentProducts,
  };
}

export async function setCategoryHomeVisibility(id: number, visible: boolean): Promise<boolean> {
  const result = await (await getPool()).request().input('id', id).input('visible', visible).query(`
    UPDATE dbo.Categories SET showOnHome=@visible WHERE id=@id AND parentId IS NULL
  `);
  return Boolean(result.rowsAffected[0]);
}

export async function saveCategoryHomeImage(id: number, imageRef: string): Promise<boolean> {
  const result = await (await getPool()).request().input('id', id).input('imageRef', imageRef).query(`
    UPDATE dbo.Categories SET homeImageRef=@imageRef WHERE id=@id AND parentId IS NULL
  `);
  return Boolean(result.rowsAffected[0]);
}

export interface InventoryItem {
  id: number;
  title: string;
  sku: string;
  imageRef: string;
  price: number;
  categoryName: string;
  stock: number;
  isActive: boolean;
  stockUpdatedAt: Date | string | null;
}

export type InventoryBucket = 'all' | 'low' | 'out' | 'in';
export interface InventoryFilters { search: string; categoryId?: number; bucket: InventoryBucket }
export interface InventoryStats { totalSkus: number; inStock: number; lowStock: number; outOfStock: number }
export interface InventoryTabCounts { all: number; low: number; out: number; in: number }

export async function getInventoryPage(filters: InventoryFilters, requestedPage: number) {
  const pool = await getPool();
  const baseConditions: string[] = [];
  const addBaseParams = (request: ReturnType<typeof pool.request>) => {
    if (filters.search) request.input('search', `%${filters.search}%`);
    if (filters.categoryId) request.input('categoryId', filters.categoryId);
  };
  if (filters.search) baseConditions.push('(p.title LIKE @search OR p.sku LIKE @search)');
  if (filters.categoryId) baseConditions.push(`(p.categoryId=@categoryId OR EXISTS (
    SELECT 1 FROM dbo.ProductCategories pc WHERE pc.productId=p.id AND pc.categoryId=@categoryId AND pc.isActive=1
  ))`);
  const baseWhere = baseConditions.length ? `WHERE ${baseConditions.join(' AND ')}` : '';
  const bucketConditions: Record<InventoryBucket, string> = { all: '', low: 'p.stock BETWEEN 1 AND 4', out: 'p.stock=0', in: 'p.stock>0' };
  const selectedCondition = bucketConditions[filters.bucket];
  const pageWhere = selectedCondition ? `${baseWhere ? `${baseWhere} AND` : 'WHERE'} ${selectedCondition}` : baseWhere;

  const statsResult = await pool.request().query(`
    SELECT COUNT_BIG(1) AS totalSkus,
      SUM(CASE WHEN stock>0 THEN CONVERT(BIGINT,1) ELSE CONVERT(BIGINT,0) END) AS inStock,
      SUM(CASE WHEN stock BETWEEN 1 AND 4 THEN CONVERT(BIGINT,1) ELSE CONVERT(BIGINT,0) END) AS lowStock,
      SUM(CASE WHEN stock=0 THEN CONVERT(BIGINT,1) ELSE CONVERT(BIGINT,0) END) AS outOfStock
    FROM dbo.Products
  `);
  const countRequest = pool.request();
  addBaseParams(countRequest);
  const tabResult = await countRequest.query(`
    SELECT COUNT_BIG(1) AS allCount,
      SUM(CASE WHEN p.stock BETWEEN 1 AND 4 THEN CONVERT(BIGINT,1) ELSE CONVERT(BIGINT,0) END) AS lowCount,
      SUM(CASE WHEN p.stock=0 THEN CONVERT(BIGINT,1) ELSE CONVERT(BIGINT,0) END) AS outCount,
      SUM(CASE WHEN p.stock>0 THEN CONVERT(BIGINT,1) ELSE CONVERT(BIGINT,0) END) AS inCount
    FROM dbo.Products p ${baseWhere}
  `);
  const tabRow = tabResult.recordset[0] as Record<string, number | string | null>;
  const tabCounts: InventoryTabCounts = { all: Number(tabRow.allCount ?? 0), low: Number(tabRow.lowCount ?? 0), out: Number(tabRow.outCount ?? 0), in: Number(tabRow.inCount ?? 0) };
  const pageSize = 25 as const;
  const totalCount = tabCounts[filters.bucket];
  const pageCount = Math.max(1, Math.ceil(totalCount / pageSize));
  const page = Math.min(Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1, pageCount);
  const pageRequest = pool.request();
  addBaseParams(pageRequest);
  const pageResult = await pageRequest.input('offset', (page - 1) * pageSize).input('pageSize', pageSize).query(`
    SELECT p.id,p.title,p.sku,p.imageRef,p.price,c.name AS categoryName,p.stock,p.isActive,p.stockUpdatedAt
    FROM dbo.Products p JOIN dbo.Categories c ON c.id=p.categoryId ${pageWhere}
    ORDER BY CASE WHEN p.stock BETWEEN 1 AND 4 THEN 0 WHEN p.stock=0 THEN 1 ELSE 2 END,p.stock,p.title,p.id
    OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
  `);
  const statsRow = statsResult.recordset[0] as Record<string, number | string | null>;
  const items = pageResult.recordset.map(raw => {
    const row = raw as Record<string, unknown>;
    return { id: Number(row.id), title: String(row.title), sku: String(row.sku), imageRef: String(row.imageRef), price: Number(row.price), categoryName: String(row.categoryName), stock: Number(row.stock), isActive: Boolean(row.isActive), stockUpdatedAt: row.stockUpdatedAt as Date | string | null } satisfies InventoryItem;
  });
  const stats: InventoryStats = { totalSkus: Number(statsRow.totalSkus ?? 0), inStock: Number(statsRow.inStock ?? 0), lowStock: Number(statsRow.lowStock ?? 0), outOfStock: Number(statsRow.outOfStock ?? 0) };
  return { items, stats, tabCounts, totalCount, page, pageCount, pageSize };
}

export interface InventoryStockChange { id: number; expectedStock: number; stock: number }
export class InventoryStockConflictError extends Error {
  constructor(readonly productId: number) { super(`Stock changed for product ${productId}. Reload inventory before saving.`); }
}

export async function saveInventoryAdjustments(changes: InventoryStockChange[]): Promise<void> {
  if (!changes.length || changes.length > 25) throw new Error('Submit between 1 and 25 stock changes.');
  const ids = new Set<number>();
  for (const change of changes) {
    if (!Number.isSafeInteger(change.id) || change.id < 1 || ids.has(change.id) || !Number.isSafeInteger(change.expectedStock) || change.expectedStock < 0 || !Number.isSafeInteger(change.stock) || change.stock < 0 || change.stock > 2_147_483_647) throw new Error('Stock changes must contain unique products and whole values of zero or more.');
    ids.add(change.id);
  }
  const tx = (await getPool()).transaction();
  await tx.begin();
  try {
    for (const change of [...changes].sort((a, b) => a.id - b.id)) {
      const result = await tx.request().input('id', change.id).input('expectedStock', change.expectedStock).input('stock', change.stock).query(`
        UPDATE dbo.Products SET stock=@stock,
          stockUpdatedAt=CASE WHEN stock<>@stock THEN SYSUTCDATETIME() ELSE stockUpdatedAt END
        WHERE id=@id AND stock=@expectedStock
      `);
      if (!result.rowsAffected[0]) throw new InventoryStockConflictError(change.id);
    }
    await tx.commit();
  } catch (error) {
    await tx.rollback();
    throw error;
  }
}

export async function updateInventoryStock(id: number, stock: number, expectedStock: number): Promise<boolean> {
  const result = await (await getPool()).request().input('id', id).input('stock', stock).input('expectedStock', expectedStock).query(`
    UPDATE dbo.Products SET stock=@stock,stockUpdatedAt=CASE WHEN stock<>@stock THEN SYSUTCDATETIME() ELSE stockUpdatedAt END
    WHERE id=@id AND stock=@expectedStock
  `);
  return Boolean(result.rowsAffected[0]);
}

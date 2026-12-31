import 'server-only';

import { DB_AVAILABLE, getPool } from '@/lib/db';
import { fallbackCategories, fallbackProductRows, getFallbackCategorySlugs } from '@/lib/sample-products';
import type { BadgeType, CategoryRow, Product, ProductRow } from '@/lib/types';

const PAGE_SIZE = 12;

export interface CollectionFilters {
  availability: 'all' | 'in-stock' | 'sold-out';
  minPrice?: number;
  maxPrice?: number;
  productType: string;
  brand: string;
  color: string;
  sort: 'featured' | 'newest' | 'price-asc' | 'price-desc' | 'name-asc';
  page: number;
}

export interface CollectionOptions {
  productTypes: string[];
  brands: string[];
  colors: string[];
}

export interface CollectionResults {
  category: CategoryRow;
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
  options: CollectionOptions;
}

function categoryPredicate(category: CategoryRow): string {
  if (category.slug === 'sale' || category.slug === 'price-drops') {
    return 'p.isActive = 1 AND p.salePrice IS NOT NULL';
  }
  if (category.slug === 'clearance') return 'p.isActive = 1 AND p.salePrice IS NOT NULL AND p.stock <= 5';
  if (category.slug === 'new-launch' || category.slug === 'new-arrivals') return 'p.isActive = 1 AND p.isNew = 1';
  return category.parentId === null
    ? 'p.isActive = 1 AND EXISTS (SELECT 1 FROM ProductCategories pc INNER JOIN Categories linkedCategory ON linkedCategory.id = pc.categoryId WHERE pc.productId = p.id AND pc.isActive = 1 AND (linkedCategory.id = @categoryId OR linkedCategory.parentId = @categoryId))'
    : 'p.isActive = 1 AND EXISTS (SELECT 1 FROM ProductCategories pc WHERE pc.productId = p.id AND pc.isActive = 1 AND pc.categoryId = @categoryId)';
}

function resolveBadge(product: ProductRow): BadgeType {
  if (product.stock === 0) return 'Sold Out';
  if (product.salePrice !== null) return 'Sale';
  if (product.isNew) return 'New';
  if (product.isBestSeller) return 'Best Seller';
  return null;
}

function makeProduct(row: ProductRow & { categorySlug: string }): Product {
  return { ...row, badge: resolveBadge(row), categorySlug: row.categorySlug };
}

function orderBy(sort: CollectionFilters['sort']): string {
  switch (sort) {
    case 'newest': return 'p.createdAt DESC, p.id DESC';
    case 'price-asc': return 'COALESCE(p.salePrice, p.price) ASC, p.id ASC';
    case 'price-desc': return 'COALESCE(p.salePrice, p.price) DESC, p.id DESC';
    case 'name-asc': return 'p.title ASC, p.id ASC';
    default: return 'p.isBestSeller DESC, p.isNew DESC, p.id DESC';
  }
}

export async function getCollection(
  slug: string,
  filters: CollectionFilters
): Promise<CollectionResults | null> {
  if (!DB_AVAILABLE) {
    if (process.env.ADMIN_MANAGED_PRODUCTS === 'true') throw new Error('SQL Server is required while admin-managed products are enabled.');
    return getFallbackCollection(slug, filters);
  }

  const pool = await getPool();
  if (!pool) throw new Error('SQL Server is not enabled for collections.');

  const categoryResult = await pool.request()
    .input('slug', slug)
    .query('SELECT id, parentId, name, slug, sortOrder, isVisible FROM Categories WHERE slug = @slug AND isVisible = 1');
  const category = categoryResult.recordset[0] as CategoryRow | undefined;
  if (!category) return null;

  const where = [categoryPredicate(category)];
  const params: Record<string, string | number> = { categoryId: category.id };
  if (filters.availability === 'in-stock') where.push('p.stock > 0');
  if (filters.availability === 'sold-out') where.push('p.stock = 0');
  if (filters.minPrice !== undefined) {
    where.push('COALESCE(p.salePrice, p.price) >= @minPrice');
    params.minPrice = filters.minPrice;
  }
  if (filters.maxPrice !== undefined) {
    where.push('COALESCE(p.salePrice, p.price) <= @maxPrice');
    params.maxPrice = filters.maxPrice;
  }
  if (filters.productType) {
    where.push('p.productType = @productType');
    params.productType = filters.productType;
  }
  if (filters.brand) {
    where.push('p.brand = @brand');
    params.brand = filters.brand;
  }
  if (filters.color) {
    where.push('p.color = @color');
    params.color = filters.color;
  }

  const whereSql = where.join(' AND ');
  const countRequest = pool.request();
  for (const [key, value] of Object.entries(params)) {
    countRequest.input(key, value);
  }

  const optionsRequest = pool.request().input('categoryId', category.id);
  const optionsWhere = categoryPredicate(category);
  const [countResult, optionsResult] = await Promise.all([
    countRequest.query(`SELECT COUNT(*) AS total FROM Products p WHERE ${whereSql}`),
    optionsRequest.query(`
      SELECT DISTINCT p.productType, p.brand, p.color
      FROM Products p
      WHERE ${optionsWhere}
      ORDER BY p.productType, p.brand, p.color
    `),
  ]);

  const total = Number((countResult.recordset[0] as { total: number }).total);
  const pageCount = Math.ceil(total / PAGE_SIZE);
  const page = Math.min(filters.page, Math.max(pageCount, 1));
  const productsRequest = pool.request();
  for (const [key, value] of Object.entries(params)) productsRequest.input(key, value);
  const productsResult = await productsRequest
    .input('offset', (page - 1) * PAGE_SIZE)
    .input('pageSize', PAGE_SIZE)
    .query(`
      SELECT p.*, c.slug AS categorySlug
      FROM Products p
      INNER JOIN Categories c ON c.id = p.categoryId
      WHERE ${whereSql}
      ORDER BY ${orderBy(filters.sort)}
      OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
    `);

  const optionRows = optionsResult.recordset as Array<{ productType: string; brand: string; color: string }>;
  return {
    category,
    products: (productsResult.recordset as Array<ProductRow & { categorySlug: string }>).map(makeProduct),
    total,
    page,
    pageSize: PAGE_SIZE,
    options: {
      productTypes: [...new Set(optionRows.map(row => row.productType).filter(Boolean))],
      brands: [...new Set(optionRows.map(row => row.brand).filter(Boolean))],
      colors: [...new Set(optionRows.map(row => row.color).filter(Boolean))],
    },
  };
}

function getFallbackCollection(slug: string, filters: CollectionFilters): CollectionResults | null {
  const category = fallbackCategories.find(item => item.slug === slug && item.isVisible);
  if (!category) return null;

  const baseProducts = fallbackProductRows.filter(product => product.isActive !== false && (() => {
    if (slug === 'sale' || slug === 'price-drops') return product.salePrice !== null;
    if (slug === 'clearance') return product.salePrice !== null && product.stock <= 5;
    if (slug === 'new-launch' || slug === 'new-arrivals') return product.isNew;

    const memberships = getFallbackCategorySlugs(product);
    if (category.parentId === null) {
      return memberships.some(membership => {
        if (membership === slug) return true;
        return fallbackCategories.some(child => child.slug === membership && child.parentId === category.id);
      });
    }
    return memberships.includes(slug);
  })());

  const optionRows = baseProducts;
  const filtered = baseProducts.filter(product => {
    const price = product.salePrice ?? product.price;
    if (filters.availability === 'in-stock' && product.stock <= 0) return false;
    if (filters.availability === 'sold-out' && product.stock > 0) return false;
    if (filters.minPrice !== undefined && price < filters.minPrice) return false;
    if (filters.maxPrice !== undefined && price > filters.maxPrice) return false;
    if (filters.productType && product.productType !== filters.productType) return false;
    if (filters.brand && product.brand !== filters.brand) return false;
    if (filters.color && product.color !== filters.color) return false;
    return true;
  });

  filtered.sort((a, b) => {
    switch (filters.sort) {
      case 'newest': return Number(b.isNew) - Number(a.isNew) || b.id - a.id;
      case 'price-asc': return (a.salePrice ?? a.price) - (b.salePrice ?? b.price) || a.id - b.id;
      case 'price-desc': return (b.salePrice ?? b.price) - (a.salePrice ?? a.price) || b.id - a.id;
      case 'name-asc': return a.title.localeCompare(b.title) || a.id - b.id;
      default: return Number(b.isBestSeller) - Number(a.isBestSeller) || Number(b.isNew) - Number(a.isNew) || b.id - a.id;
    }
  });

  const total = filtered.length;
  const pageCount = Math.ceil(total / PAGE_SIZE);
  const page = Math.min(filters.page, Math.max(pageCount, 1));
  const products = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map(product => ({
    ...product,
    badge: resolveBadge(product),
    categorySlug: fallbackCategories.find(item => item.id === product.categoryId)?.slug ?? '',
  }));

  return {
    category,
    products,
    total,
    page,
    pageSize: PAGE_SIZE,
    options: {
      productTypes: [...new Set(optionRows.map(product => product.productType).filter(Boolean))].sort(),
      brands: [...new Set(optionRows.map(product => product.brand).filter(Boolean))].sort(),
      colors: [...new Set(optionRows.map(product => product.color).filter(Boolean))].sort(),
    },
  };
}

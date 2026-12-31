import 'server-only';

import { DB_AVAILABLE, getPool } from '@/lib/db';
import { fallbackCategories, getFallbackCategorySlugs } from '@/lib/sample-products';
import { fallbackProductRows } from '@/lib/sample-products';
import { toProduct } from '@/lib/queries/products';
import type { CategoryRow, Product, ProductRow } from '@/lib/types';

export interface SearchCategory {
  name: string;
  slug: string;
}

export type SearchSort = 'relevance' | 'name' | 'price-asc' | 'price-desc';

export interface SearchResults {
  categories: SearchCategory[];
  products: Product[];
  total: number;
  page: number;
  pageSize: number;
}

const pageSize = 12;
const visibleCategories = (fallbackCategories as CategoryRow[]).filter(category => category.isVisible);
const categoryBySlug = new Map(visibleCategories.map(category => [category.slug, category]));
const activeFallbackProducts: Product[] = fallbackProductRows
  .filter(product => product.isActive !== false)
  .map(product => toProduct(product));

function contains(value: string | null | undefined, term: string): boolean {
  return (value ?? '').toLocaleLowerCase().includes(term.toLocaleLowerCase());
}

function matchingCategories(term: string): SearchCategory[] {
  return visibleCategories
    .filter(category => contains(category.name, term))
    .map(({ name, slug }) => ({ name, slug }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

function matchingProduct(product: Product, term: string): boolean {
  if ([product.title, product.sku, product.productType, product.brand].some(value => contains(value, term))) return true;
  return getFallbackCategorySlugs(product).some(slug => {
    const category = categoryBySlug.get(slug);
    return category ? contains(category.name, term) : false;
  });
}

function sortProducts(products: Product[], sort: SearchSort, term: string): Product[] {
  const relevance = (product: Product) => {
    const query = term.toLocaleLowerCase();
    const title = product.title.toLocaleLowerCase();
    if (title === query) return 0;
    if (title.startsWith(query)) return 1;
    if (product.sku.toLocaleLowerCase() === query) return 2;
    if (title.includes(query)) return 3;
    return 4;
  };
  return [...products].sort((a, b) => {
    if (sort === 'name') return a.title.localeCompare(b.title) || a.id - b.id;
    if (sort === 'price-asc') return (a.salePrice ?? a.price) - (b.salePrice ?? b.price) || a.id - b.id;
    if (sort === 'price-desc') return (b.salePrice ?? b.price) - (a.salePrice ?? a.price) || a.id - b.id;
    return relevance(a) - relevance(b) || a.id - b.id;
  });
}

function safeSort(value: string | undefined): SearchSort {
  return value === 'name' || value === 'price-asc' || value === 'price-desc' ? value : 'relevance';
}

export async function getSearchCategories(term: string): Promise<SearchCategory[]> {
  const query = term.trim();
  if (!query) return [];
  if (!DB_AVAILABLE) return matchingCategories(query);

  const pool = await getPool();
  if (!pool) return matchingCategories(query);
  const result = await pool.request()
    .input('pattern', `%${query}%`)
    .query(`
      SELECT name, slug
      FROM Categories
      WHERE isVisible = 1 AND name LIKE @pattern
        AND slug NOT IN ('blogs', 'gift-registry')
      ORDER BY name
    `);
  return result.recordset as SearchCategory[];
}

export async function getSearchResults(
  term: string,
  options: { page?: number; sort?: string } = {},
): Promise<SearchResults> {
  const query = term.trim();
  const page = Math.max(1, Math.floor(options.page ?? 1));
  const sort = safeSort(options.sort);
  if (!query) return { categories: [], products: [], total: 0, page, pageSize };
  const categoriesPromise = getSearchCategories(query);

  if (!DB_AVAILABLE) {
    const matching = activeFallbackProducts.filter(product => matchingProduct(product, query));
    const sorted = sortProducts(matching, sort, query);
    return {
      categories: await categoriesPromise,
      products: sorted.slice((page - 1) * pageSize, page * pageSize),
      total: sorted.length,
      page,
      pageSize,
    };
  }

  const pool = await getPool();
  if (!pool) return { categories: await categoriesPromise, products: [], total: 0, page, pageSize };
  const pattern = `%${query}%`;
  const baseWhere = `
    p.isActive = 1 AND c.isVisible = 1 AND (
      p.title LIKE @pattern OR p.sku LIKE @pattern OR p.productType LIKE @pattern OR p.brand LIKE @pattern
      OR EXISTS (
        SELECT 1 FROM Categories matchedCategory
        WHERE matchedCategory.isVisible = 1 AND matchedCategory.name LIKE @pattern
          AND (matchedCategory.id = p.categoryId OR EXISTS (
            SELECT 1 FROM ProductCategories pc
            WHERE pc.productId = p.id AND pc.categoryId = matchedCategory.id AND pc.isActive = 1
          ))
      )
    )`;
  const countResult = await pool.request()
    .input('pattern', pattern)
    .query(`SELECT COUNT_BIG(1) AS total FROM Products p JOIN Categories c ON c.id = p.categoryId WHERE ${baseWhere}`);
  const countRow = countResult.recordset[0] as { total?: number | string } | undefined;
  const total = Number(countRow?.total ?? 0);
  const orderBy = sort === 'name'
    ? 'p.title ASC, p.id ASC'
    : sort === 'price-asc'
      ? 'ISNULL(p.salePrice, p.price) ASC, p.id ASC'
      : sort === 'price-desc'
        ? 'ISNULL(p.salePrice, p.price) DESC, p.id ASC'
        : 'CASE WHEN p.title = @query THEN 0 WHEN p.title LIKE @prefix THEN 1 WHEN p.sku = @query THEN 2 WHEN p.title LIKE @pattern THEN 3 ELSE 4 END, p.id ASC';
  const rowsResult = await pool.request()
    .input('pattern', pattern)
    .input('query', query)
    .input('prefix', `${query}%`)
    .input('offset', (page - 1) * pageSize)
    .input('pageSize', pageSize)
    .query(`
      SELECT p.*, c.slug AS categorySlug, c.name AS categoryName
      FROM Products p JOIN Categories c ON c.id = p.categoryId
      WHERE ${baseWhere}
      ORDER BY ${orderBy}
      OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
    `);

  return {
    categories: await categoriesPromise,
    products: (rowsResult.recordset as (ProductRow & { categorySlug: string; categoryName: string })[]).map(row => toProduct(row)),
    total,
    page,
    pageSize,
  };
}

export async function getSearchSuggestions(term: string): Promise<{ categories: SearchCategory[]; products: Product[] }> {
  const query = term.trim();
  if (!query) return { categories: [], products: [] };
  if (!DB_AVAILABLE) {
    return {
      categories: matchingCategories(query).slice(0, 8),
      products: sortProducts(activeFallbackProducts.filter(product => matchingProduct(product, query)), 'relevance', query).slice(0, 5),
    };
  }
  const results = await getSearchResults(query, { page: 1, sort: 'relevance' });
  return { categories: results.categories.slice(0, 8), products: results.products.slice(0, 5) };
}

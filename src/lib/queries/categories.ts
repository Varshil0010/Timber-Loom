/**
 * Category query functions.
 *
 * Returns the full navigation tree used by MegaMenu and MobileMenu.
 * SQL path is activated by DB_AVAILABLE=true (see src/lib/db.ts).
 * JSON path reads src/data/categories.json.
 *
 * NOTE: Promo tile content (image, cta) is always read from categories.json
 * because it is editorial content, not database content.
 */
import 'server-only';
import { cache } from 'react';
import { DB_AVAILABLE, getPool } from '@/lib/db';
import type { NavItem, CategoryRow, CategoryTile } from '@/lib/types';
import { logEvent } from '@/lib/logger';

import rawCategories from '@/data/categories.json';

// JSON data is richer than the DB row — it includes columns + promo
interface CategoryJson extends CategoryRow {
  columns: Array<{ items: Array<{ name: string; slug: string; isBold?: boolean }> }>;
  promo: {
    image: string;
    imageAlt: string;
    title: string;
    cta: string;
    href: string;
  } | null;
  isAccent?: boolean;
}

const jsonCategories = rawCategories as CategoryJson[];

// Build a lookup map for promo tiles and columns (always from JSON)
const promoBySlug = new Map(jsonCategories.map(c => [c.slug, c.promo]));
const columnsBySlug = new Map(jsonCategories.map(c => [c.slug, c.columns ?? []]));
const isAccentBySlug = new Map(jsonCategories.map(c => [c.slug, c.isAccent ?? false]));

function rowToNavItem(row: CategoryRow): NavItem {
  const columns = columnsBySlug.get(row.slug) ?? [];
  const promo   = promoBySlug.get(row.slug) ?? undefined;
  return {
    label:   row.name,
    slug:    row.slug,
    href:    row.slug === 'sale' ? '/sale' : row.slug === 'blogs' || row.slug === 'gift-registry' ? '#' : `/collections/${row.slug}`,
    hasMenu: columns.length > 0,
    columns: columns.length > 0 ? columns : undefined,
    promo:   promo ? { ...promo, href: row.slug === 'sale' ? '/sale' : `/collections/${row.slug}` } : undefined,
    isAccent: isAccentBySlug.get(row.slug) ?? false,
  };
}

/**
 * Returns the top-level navigation items in sort order.
 * Each item that has subcategories carries its columns and optional promo tile.
 */
export const getCategoryTree = cache(async (): Promise<NavItem[]> => {
  if (DB_AVAILABLE) {
    try {
      const pool = await getPool();
      if (pool) {
        const result = await pool.request().query(`
          SELECT id, parentId, name, slug, sortOrder, isVisible
          FROM   Categories
          WHERE  parentId IS NULL AND isVisible = 1
          ORDER  BY sortOrder
        `);
        return (result.recordset as CategoryRow[]).map(rowToNavItem);
      }
    } catch (err) {
      await logEvent('error', 'category_database_read_failed', err);
      throw err;
    }
  }

  // JSON fallback — filter to top-level, visible, sorted
  return jsonCategories
    .filter(c => c.parentId === null && c.isVisible)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(rowToNavItem);
});

// ── Category tiles (Top Categories grid) ─────────────────────────────────────
// Tile copy/imagery is editorial content, so it always comes from JSON.

import rawTiles from '@/data/category-tiles.json';

export const getCategoryTiles = cache(async (): Promise<CategoryTile[]> => {
  if (DB_AVAILABLE) {
    const pool = await getPool();
    if (pool) {
      try {
        const result = await pool.request().query(`
          SELECT name,slug,homeImageRef
          FROM dbo.Categories
          WHERE parentId IS NULL AND showOnHome=1
          ORDER BY sortOrder,id
        `);
        return (result.recordset as Array<{ name: string; slug: string; homeImageRef: string | null }>).map(category => {
          const href = category.slug === 'sale' ? '/sale' : `/collections/${category.slug}`;
          const editorialTile = (rawTiles as CategoryTile[]).find(tile => tile.href === href);
          return {
            name: category.name,
            href,
            image: category.homeImageRef || editorialTile?.image || '/images/categories/bedroom.jpg',
            imageAlt: editorialTile?.imageAlt || `${category.name} furniture category`,
          };
        });
      } catch (error) {
        await logEvent('error', 'home_categories_database_read_failed', error);
        throw error;
      }
    }
  }
  return rawTiles as CategoryTile[];
});

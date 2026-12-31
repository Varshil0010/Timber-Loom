import type { CategoryRow, ProductRow } from '@/lib/types';

import rawCategories from '@/data/categories.json';
import rawProducts from '@/data/products.json';
import productCategoryExtras from '@/data/product-category-extras.json';
import subcategorySamplePlan from '@/data/subcategory-sample-plan.json';
import { productImageForCategory } from '@/lib/product-images';

interface SamplePlanRow {
  categorySlug: string;
  parentSlug: string;
  title: string;
  productType: string;
  prefix: string;
  newCount: number;
  basePrice: number;
}

interface CategoryJson extends CategoryRow {
  columns: Array<{ items: Array<{ name: string; slug: string }> }>;
}

const categories = rawCategories as CategoryJson[];
const rootBySlug = new Map(categories.map(category => [category.slug, category]));
const baseProducts = rawProducts as ProductRow[];
const samplePlan = subcategorySamplePlan as SamplePlanRow[];

const rootBrands: Record<string, string> = {
  'living-room': 'TimberCo',
  bedroom: 'NordHome',
  'dining-kitchen': 'TimberCo',
  office: 'WorkHaus',
  outdoor: 'SunCraft',
  entryway: 'Loom & Co',
  decor: 'ArtHouse',
  mirrors: 'GlassHaus',
  lighting: 'BrightNest',
};

const sampleColors = ['Walnut', 'Natural', 'Oak', 'Stone'];
const firstSampleId = Math.max(...baseProducts.map(product => product.id)) + 1;
let nextSampleId = firstSampleId;

export const sampleProducts: ProductRow[] = samplePlan.flatMap(plan => {
  const parent = rootBySlug.get(plan.parentSlug);
  if (!parent) throw new Error(`Missing main category ${plan.parentSlug} for ${plan.categorySlug}`);

  return Array.from({ length: plan.newCount }, (_, index) => {
    const sampleNumber = 101 + index;
    const price = plan.basePrice + index * 500;
    const salePrice = sampleNumber % 2 === 0 ? Math.round(price * 0.9) : null;

    return {
      id: nextSampleId++,
      categoryId: parent.id,
      sku: `SKU-${plan.prefix}-${sampleNumber}`,
      slug: `${plan.prefix.toLowerCase()}-sample-${sampleNumber}`,
      title: `${plan.title} ${sampleNumber}`,
      productType: plan.productType,
      brand: rootBrands[plan.parentSlug] ?? 'TimberCo',
      color: sampleColors[index % sampleColors.length],
      price,
      salePrice,
      stock: sampleNumber === 104 ? 4 : 10 + index,
      isNew: sampleNumber === 101,
      isBestSeller: sampleNumber === 102,
      imageRef: productImageForCategory(plan.categorySlug, index),
      description: null,
    };
  });
});

export const fallbackProductRows = [...baseProducts, ...sampleProducts];

const extrasBySku = new Map(
  (productCategoryExtras as Array<{ sku: string; categories: string[] }>).map(row => [row.sku, row.categories])
);

const sampleCategoryBySku = new Map<string, string>(
  samplePlan.flatMap(plan => Array.from({ length: plan.newCount }, (_, index) => [
    `SKU-${plan.prefix}-${101 + index}`,
    plan.categorySlug,
  ] as const))
);

const mainSlugById = new Map(categories.map(category => [category.id, category.slug]));

export function getFallbackCategorySlugs(product: ProductRow): string[] {
  const mainSlug = mainSlugById.get(product.categoryId);
  const slugs = new Set<string>();
  if (mainSlug) slugs.add(mainSlug);
  for (const slug of extrasBySku.get(product.sku) ?? []) slugs.add(slug);
  const sampleCategory = sampleCategoryBySku.get(product.sku);
  if (sampleCategory) slugs.add(sampleCategory);
  if (product.salePrice !== null) slugs.add('price-drops');
  if (product.isNew) slugs.add('new-arrivals');
  if (product.salePrice !== null && product.stock <= 5) slugs.add('clearance');
  return [...slugs];
}

const childCategories: CategoryRow[] = [];
let childId = 10_000;
for (const parent of categories) {
  let sortOrder = 0;
  for (const column of parent.columns) {
    for (const item of column.items) {
      childCategories.push({
        id: childId++,
        parentId: parent.id,
        name: item.name,
        slug: item.slug,
        sortOrder: ++sortOrder,
        isVisible: true,
      });
    }
  }
}

export const fallbackCategories: CategoryRow[] = [...categories, ...childCategories];

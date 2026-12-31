import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { connection } from 'next/server';

import ProductCard from '@/components/product/ProductCard';
import CollectionFilterPanel from '@/components/collection/CollectionFilters';
import CollectionSort from '@/components/collection/CollectionSort';
import { getCollection, type CollectionFilters } from '@/lib/queries/collections';

export const instant = false;
export const metadata: Metadata = { title: 'Sale | Timber & Loom' };

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? '' : value ?? '';
}

function parsePrice(value: string): number | undefined {
  if (!value.trim()) return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
}

function parseFilters(params: SearchParams): CollectionFilters {
  const availability = firstValue(params.availability);
  const sort = firstValue(params.sort);
  const pageValue = Number.parseInt(firstValue(params.page), 10);
  return {
    availability: availability === 'in-stock' || availability === 'sold-out' ? availability : 'all',
    minPrice: parsePrice(firstValue(params.minPrice)),
    maxPrice: parsePrice(firstValue(params.maxPrice)),
    productType: firstValue(params.productType),
    brand: firstValue(params.brand),
    color: firstValue(params.color),
    sort: sort === 'newest' || sort === 'price-asc' || sort === 'price-desc' || sort === 'name-asc' ? sort : 'featured',
    page: Number.isSafeInteger(pageValue) && pageValue > 0 ? Math.min(pageValue, 100_000) : 1,
  };
}

function pageHref(filters: CollectionFilters, page: number): string {
  const query = new URLSearchParams();
  if (filters.availability !== 'all') query.set('availability', filters.availability);
  if (filters.minPrice !== undefined) query.set('minPrice', String(filters.minPrice));
  if (filters.maxPrice !== undefined) query.set('maxPrice', String(filters.maxPrice));
  if (filters.productType) query.set('productType', filters.productType);
  if (filters.brand) query.set('brand', filters.brand);
  if (filters.color) query.set('color', filters.color);
  if (filters.sort !== 'featured') query.set('sort', filters.sort);
  query.set('page', String(page));
  return `/sale?${query.toString()}`;
}

export default function SalePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return <Suspense fallback={<main className="min-h-screen bg-brand-bg" aria-label="Loading sale products" />}>
    <SaleContent searchParams={searchParams} />
  </Suspense>;
}

async function SaleContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  const filters = parseFilters(await searchParams);
  const collection = await getCollection('sale', filters);
  if (!collection) return <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-10 md:px-6 md:py-14"><h1 className="text-3xl font-bold text-brand-walnut">Sale</h1><p className="mt-8 rounded-xl border border-brand-border bg-white px-6 py-14 text-center text-lg font-medium text-brand-walnut">No sale products right now</p></main>;

  const pageCount = Math.ceil(collection.total / collection.pageSize);
  const currentPage = Math.min(filters.page, Math.max(pageCount, 1));
  const activeCount = Number(filters.availability !== 'all') + Number(filters.minPrice !== undefined) + Number(filters.maxPrice !== undefined) + Number(Boolean(filters.productType)) + Number(Boolean(filters.brand)) + Number(Boolean(filters.color));

  return <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-10 md:px-6 md:py-14">
    <nav aria-label="Breadcrumb" className="mb-5 text-sm text-brand-sage">
      <Link href="/" className="hover:text-brand-accent">Home</Link><span aria-hidden="true"> / </span><span aria-current="page" className="text-brand-walnut">Sale</span>
    </nav>
    <div className="mb-8"><p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-sage">Timber &amp; Loom</p><h1 className="mt-1 text-3xl font-bold text-brand-walnut md:text-4xl">Sale</h1></div>
    <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
      <CollectionFilterPanel action="/sale" availability={filters.availability} minPrice={filters.minPrice} maxPrice={filters.maxPrice} productType={filters.productType} brand={filters.brand} color={filters.color} sort={filters.sort} productTypes={collection.options.productTypes} brands={collection.options.brands} colors={collection.options.colors} activeCount={activeCount} />
      <section className="min-w-0 lg:col-span-9" aria-label="Sale products">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border bg-brand-cream px-4 py-3">
          <p className="text-sm text-brand-sage" aria-live="polite">{collection.total} {collection.total === 1 ? 'item' : 'items'}</p>
          <CollectionSort basePath="/sale" sort={filters.sort} availability={filters.availability} minPrice={filters.minPrice} maxPrice={filters.maxPrice} productType={filters.productType} brand={filters.brand} color={filters.color} />
        </div>
        {collection.products.length === 0 ? <p className="rounded-xl border border-brand-border bg-white px-6 py-14 text-center text-lg font-medium text-brand-walnut">No sale products right now</p> : <>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
            {collection.products.map(product => <li key={product.id}><ProductCard product={product} /></li>)}
          </ul>
          {pageCount > 1 && <nav aria-label="Sale pagination" className="mt-10 flex items-center justify-center gap-4">
            {currentPage > 1 ? <Link href={pageHref(filters, currentPage - 1)} className="flex h-11 items-center rounded-full border border-brand-border px-5 text-sm font-semibold text-brand-walnut hover:bg-brand-cream">Previous</Link> : <span className="flex h-11 items-center rounded-full border border-brand-border px-5 text-sm text-brand-sage" aria-disabled="true">Previous</span>}
            <span className="text-sm text-brand-walnut" aria-current="page">Page {currentPage} of {pageCount}</span>
            {currentPage < pageCount ? <Link href={pageHref(filters, currentPage + 1)} className="flex h-11 items-center rounded-full border border-brand-border px-5 text-sm font-semibold text-brand-walnut hover:bg-brand-cream">Next</Link> : <span className="flex h-11 items-center rounded-full border border-brand-border px-5 text-sm text-brand-sage" aria-disabled="true">Next</span>}
          </nav>}
        </>}
      </section>
    </div>
  </main>;
}

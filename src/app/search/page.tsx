import Link from 'next/link';
import { connection } from 'next/server';
import { Suspense } from 'react';
import ProductCard from '@/components/product/ProductCard';
import CategoryAnalyticsLink from '@/components/analytics/CategoryAnalyticsLink';
import { getSearchResults, type SearchSort } from '@/lib/queries/search';

export const instant = false;

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? '' : value ?? '';
}

function pageHref(query: string, sort: SearchSort, page: number): string {
  const params = new URLSearchParams({ q: query, sort, page: String(page) });
  return `/search?${params.toString()}`;
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  return (
    <Suspense fallback={<main className="min-h-screen bg-brand-bg" aria-label="Loading search results" />}>
      <SearchPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchPageContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  const params = await searchParams;
  const query = first(params.q).trim();
  const requestedPage = Number.parseInt(first(params.page), 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const rawSort = first(params.sort);
  const sort: SearchSort = rawSort === 'name' || rawSort === 'price-asc' || rawSort === 'price-desc' ? rawSort : 'relevance';
  const results = await getSearchResults(query, { page, sort });
  const pageCount = Math.ceil(results.total / results.pageSize);
  const currentPage = Math.min(page, Math.max(pageCount, 1));

  return (
    <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-10 md:px-6 md:py-14">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-brand-sage">
        <Link href="/" className="hover:text-brand-accent">Home</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page" className="text-brand-walnut">Search</span>
      </nav>

      <h1 className="text-3xl font-bold text-brand-walnut md:text-4xl">Search results</h1>
      {query ? <p className="mt-2 text-sm text-brand-sage">Results for “{query}”</p> : <p className="mt-2 text-sm text-brand-sage">Search products by name, SKU, category, type, or brand.</p>}

      {query && results.categories.length > 0 && <section aria-labelledby="search-categories-heading" className="mt-8">
        <h2 id="search-categories-heading" className="text-lg font-semibold text-brand-walnut">Matching categories</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {results.categories.map(category => <li key={category.slug}>
            <CategoryAnalyticsLink href={`/collections/${category.slug}`} slug={category.slug} className="inline-flex min-h-10 items-center rounded-full border border-brand-border bg-white px-4 text-sm font-medium text-brand-walnut transition-colors hover:bg-brand-cream">
              {category.name}
            </CategoryAnalyticsLink>
          </li>)}
        </ul>
      </section>}

      {query && results.total > 0 ? <section aria-labelledby="search-products-heading" className="mt-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-border bg-brand-cream px-4 py-3">
          <div>
            <h2 id="search-products-heading" className="font-semibold text-brand-walnut">Products</h2>
            <p className="text-sm text-brand-sage" aria-live="polite">{results.total} {results.total === 1 ? 'product' : 'products'}</p>
          </div>
          <form action="/search" method="get" className="flex items-center gap-2 text-sm text-brand-walnut">
            <input type="hidden" name="q" value={query} />
            <label htmlFor="search-sort">Sort by</label>
            <select id="search-sort" name="sort" defaultValue={sort} className="min-h-10 rounded-full border border-brand-border bg-white px-3 text-sm">
              <option value="relevance">Relevance</option>
              <option value="name">Name A–Z</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
            <button type="submit" className="min-h-10 rounded-full bg-brand-accent px-4 text-sm font-semibold text-white hover:bg-brand-walnut">Apply</button>
          </form>
        </div>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4">
          {results.products.map(product => <li key={product.id}><ProductCard product={product} /></li>)}
        </ul>
        {pageCount > 1 && <nav aria-label="Search results pagination" className="mt-10 flex items-center justify-center gap-4">
          {currentPage > 1
            ? <Link href={pageHref(query, sort, currentPage - 1)} className="flex h-11 items-center rounded-full border border-brand-border px-5 text-sm font-semibold text-brand-walnut hover:bg-brand-cream">Previous</Link>
            : <span className="flex h-11 items-center rounded-full border border-brand-border px-5 text-sm text-brand-sage" aria-disabled="true">Previous</span>}
          <span className="text-sm text-brand-walnut" aria-current="page">Page {currentPage} of {pageCount}</span>
          {currentPage < pageCount
            ? <Link href={pageHref(query, sort, currentPage + 1)} className="flex h-11 items-center rounded-full border border-brand-border px-5 text-sm font-semibold text-brand-walnut hover:bg-brand-cream">Next</Link>
            : <span className="flex h-11 items-center rounded-full border border-brand-border px-5 text-sm text-brand-sage" aria-disabled="true">Next</span>}
        </nav>}
      </section> : query && results.categories.length === 0 ? <section className="mt-10 rounded-2xl border border-brand-border bg-white px-6 py-10 text-brand-walnut">
        <h2 className="text-xl font-semibold">No results for “{query}”</h2>
        <p className="mt-2 text-brand-sage">Try another word, or browse:</p>
        <ul className="mt-5 flex flex-wrap gap-3">
          {[
            ['Sofas', 'sofas'],
            ['Beds', 'beds'],
            ['Coffee Tables', 'coffee-tables'],
            ['Lighting', 'lighting'],
          ].map(([label, slug]) => <li key={slug}>
            <Link href={`/collections/${slug}`} className="inline-flex min-h-11 items-center rounded-full bg-brand-accent px-5 text-sm font-semibold text-white hover:bg-brand-walnut">{label}</Link>
          </li>)}
        </ul>
      </section> : query ? <p className="mt-8 text-sm text-brand-sage">No matching products in these categories.</p> : null}
    </main>
  );
}

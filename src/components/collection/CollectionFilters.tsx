'use client';

import Link from 'next/link';
import { useState } from 'react';

interface CollectionFiltersProps {
  action: string;
  availability: string;
  minPrice?: number;
  maxPrice?: number;
  productType: string;
  brand: string;
  color: string;
  sort: string;
  productTypes: string[];
  brands: string[];
  colors: string[];
  activeCount: number;
}

const selectClass = 'mt-2 h-11 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-walnut focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accent';
const inputClass = 'h-11 min-w-0 w-1/2 rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-walnut focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accent';

function FilterFields({ filters }: { filters: CollectionFiltersProps }) {
  return <>
    <details open className="border-b border-brand-border py-3">
      <summary className="cursor-pointer list-none font-semibold text-brand-walnut">Availability</summary>
      <select name="availability" defaultValue={filters.availability} aria-label="Availability" className={selectClass}>
        <option value="all">All items</option><option value="in-stock">In stock</option><option value="sold-out">Sold out</option>
      </select>
    </details>
    <details open className="border-b border-brand-border py-3">
      <summary className="cursor-pointer list-none font-semibold text-brand-walnut">Price (₹)</summary>
      <div className="mt-2 flex gap-2">
        <input name="minPrice" type="number" min="0" step="1" defaultValue={filters.minPrice} placeholder="From" aria-label="Minimum price" className={inputClass} />
        <input name="maxPrice" type="number" min="0" step="1" defaultValue={filters.maxPrice} placeholder="To" aria-label="Maximum price" className={inputClass} />
      </div>
    </details>
    <details open className="border-b border-brand-border py-3">
      <summary className="cursor-pointer list-none font-semibold text-brand-walnut">Product type</summary>
      <select name="productType" defaultValue={filters.productType} aria-label="Product type" className={selectClass}>
        <option value="">All types</option>{filters.productTypes.map(value => <option key={value} value={value}>{value}</option>)}
      </select>
    </details>
    <details open className="border-b border-brand-border py-3">
      <summary className="cursor-pointer list-none font-semibold text-brand-walnut">Brand</summary>
      <select name="brand" defaultValue={filters.brand} aria-label="Brand" className={selectClass}>
        <option value="">All brands</option>{filters.brands.map(value => <option key={value} value={value}>{value}</option>)}
      </select>
    </details>
    <details open className="py-3">
      <summary className="cursor-pointer list-none font-semibold text-brand-walnut">Color</summary>
      <select name="color" defaultValue={filters.color} aria-label="Color" className={selectClass}>
        <option value="">All colors</option>{filters.colors.map(value => <option key={value} value={value}>{value}</option>)}
      </select>
    </details>
  </>;
}

function FilterForm({ filters, onApply }: { filters: CollectionFiltersProps; onApply?: () => void }) {
  return <form action={filters.action} method="get" onSubmit={onApply}>
    <input type="hidden" name="sort" value={filters.sort} />
    <FilterFields filters={filters} />
    <div className="mt-4 flex items-center gap-3">
      <button type="submit" className="h-11 flex-1 rounded-full bg-brand-accent px-5 text-sm font-semibold text-white hover:bg-brand-walnut focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent">Apply</button>
      <Link href={filters.action} onClick={onApply} className="text-sm font-semibold text-brand-accent underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accent">Clear</Link>
    </div>
  </form>;
}

export default function CollectionFilters(filters: CollectionFiltersProps) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return <>
    <aside className="hidden lg:block lg:col-span-3">
      <div className="sticky top-6 rounded-2xl border border-brand-border bg-white p-5">
        <div className="mb-2 flex items-center justify-between"><h2 className="text-lg font-bold text-brand-walnut">Filters</h2>{filters.activeCount > 0 && <span className="rounded-full bg-brand-cream px-2.5 py-1 text-xs font-bold text-brand-walnut">{filters.activeCount} active</span>}</div>
        <FilterForm filters={filters} />
        {filters.activeCount > 0 && <Link href={filters.action} className="mt-4 inline-block text-sm font-semibold text-brand-accent underline underline-offset-4">Clear all</Link>}
      </div>
    </aside>

    <div className="mb-4 lg:hidden">
      <button type="button" aria-expanded={open} aria-controls="collection-filter-panel" onClick={() => setOpen(true)} className="flex h-11 items-center gap-2 rounded-full border border-brand-border bg-white px-5 text-sm font-semibold text-brand-walnut focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accent">
        Filters{filters.activeCount > 0 && <span className="rounded-full bg-brand-accent px-2 py-0.5 text-xs text-white">{filters.activeCount}</span>}
      </button>
    </div>
    {open && <div className="fixed inset-0 z-50 lg:hidden">
      <button type="button" aria-label="Close filters" onClick={close} className="absolute inset-0 bg-brand-walnut/50" />
      <section id="collection-filter-panel" role="dialog" aria-modal="true" aria-labelledby="mobile-filter-title" className="absolute inset-y-0 left-0 flex w-[min(88vw,380px)] animate-[mobile-menu-in_200ms_ease-out] flex-col overflow-y-auto bg-brand-bg p-5 shadow-2xl">
        <div className="mb-4 flex items-center justify-between"><h2 id="mobile-filter-title" className="text-xl font-bold text-brand-walnut">Filters{filters.activeCount > 0 ? ` (${filters.activeCount})` : ''}</h2><button type="button" aria-label="Close filters" onClick={close} className="h-10 w-10 rounded-full border border-brand-border bg-white text-xl text-brand-walnut focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accent">×</button></div>
        <FilterForm filters={filters} onApply={close} />
        {filters.activeCount > 0 && <Link href={filters.action} onClick={close} className="mt-4 text-center text-sm font-semibold text-brand-accent underline underline-offset-4">Clear all</Link>}
      </section>
    </div>}
  </>;
}

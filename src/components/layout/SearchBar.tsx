'use client';

import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { formatINR } from '@/lib/format';
import { trackStoreAnalyticsEvent, trackSubmittedSearch } from '@/lib/store-analytics';

interface SearchCategory {
  name: string;
  slug: string;
}

interface SearchProduct {
  id: number;
  title: string;
  slug: string;
  sku: string;
  imageRef: string;
  price: number;
  salePrice: number | null;
}

interface Suggestions {
  categories: SearchCategory[];
  products: SearchProduct[];
}

const emptySuggestions: Suggestions = { categories: [], products: [] };

export default function SearchBar() {
  const router = useRouter();
  const inputId = useId();
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestions>(emptySuggestions);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const resultCount = suggestions.categories.length + suggestions.products.length;

  useEffect(() => {
    const term = query.trim();
    requestRef.current?.abort();
    if (!term) {
      return;
    }

    const controller = new AbortController();
    requestRef.current = controller;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(term)}`, { signal: controller.signal });
        if (!response.ok) throw new Error('Search suggestions failed');
        const data = await response.json() as Suggestions;
        setSuggestions(data);
        setActiveIndex(-1);
        setOpen(true);
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError')) {
          setSuggestions(emptySuggestions);
          setOpen(false);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (!term) return;
    setOpen(false);
    trackSubmittedSearch(term);
    router.push(`/search?q=${encodeURIComponent(term)}`);
  }

  function navigateToActive() {
    if (activeIndex < 0 || activeIndex >= resultCount) return false;
    const category = suggestions.categories[activeIndex];
    if (category) router.push(`/collections/${category.slug}`);
    else {
      const product = suggestions.products[activeIndex - suggestions.categories.length];
      if (product) router.push(`/products/${product.slug}`);
    }
    setOpen(false);
    return true;
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (event.key === 'ArrowDown' && resultCount > 0) {
      event.preventDefault();
      setOpen(true);
      setActiveIndex(index => (index + 1) % resultCount);
    } else if (event.key === 'ArrowUp' && resultCount > 0) {
      event.preventDefault();
      setOpen(true);
      setActiveIndex(index => index <= 0 ? resultCount - 1 : index - 1);
    } else if (event.key === 'Enter' && navigateToActive()) {
      event.preventDefault();
    }
  }

  return (
    <div ref={rootRef} className="relative w-full">
      <form role="search" action="/search" method="get" className="flex w-full items-center gap-2" onSubmit={submit}>
        <label htmlFor={inputId} className="sr-only">Search products and categories</label>
        <input
          id={inputId}
          type="search"
          name="q"
          value={query}
          onChange={event => {
            const nextQuery = event.target.value;
            setQuery(nextQuery);
            if (!nextQuery.trim()) {
              requestRef.current?.abort();
              setSuggestions(emptySuggestions);
              setOpen(false);
              setLoading(false);
            }
          }}
          onFocus={() => { if (resultCount > 0) setOpen(true); }}
          onKeyDown={handleKeyDown}
          placeholder="Search sofas, beds, dining sets…"
          autoComplete="off"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open && resultCount > 0}
          aria-controls={`${inputId}-suggestions`}
          aria-activedescendant={activeIndex >= 0 ? `${inputId}-option-${activeIndex}` : undefined}
          className="h-11 w-full rounded-full border border-brand-border bg-white px-4 text-sm text-brand-walnut placeholder:text-brand-sage/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent"
        />
        <button
          type="submit"
          aria-label="Search"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-accent text-white transition-colors hover:bg-brand-walnut"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        </button>
      </form>
      {open && (resultCount > 0 || loading) && (
        <div id={`${inputId}-suggestions`} role="listbox" aria-label="Search suggestions" className="absolute left-0 right-0 top-full z-50 mt-2 max-h-[min(70vh,28rem)] overflow-y-auto rounded-2xl border border-brand-border bg-white p-2 shadow-xl">
          {suggestions.categories.length > 0 && <>
            <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-brand-sage">Categories</p>
            {suggestions.categories.map((category, index) => (
              <Link
                id={`${inputId}-option-${index}`}
                role="option"
                aria-selected={activeIndex === index}
                key={category.slug}
                href={`/collections/${category.slug}`}
                onClick={() => { setOpen(false); trackStoreAnalyticsEvent({ type: 'category-click', categorySlug: category.slug }); }}
                className={`block rounded-xl px-3 py-2.5 text-sm font-medium text-brand-walnut hover:bg-brand-cream ${activeIndex === index ? 'bg-brand-cream' : ''}`}
              >{category.name}</Link>
            ))}
          </>}
          {suggestions.products.length > 0 && <>
            <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-brand-sage">Products</p>
            {suggestions.products.map((product, index) => {
              const optionIndex = suggestions.categories.length + index;
              return <Link
                id={`${inputId}-option-${optionIndex}`}
                role="option"
                aria-selected={activeIndex === optionIndex}
                key={product.id}
                href={`/products/${product.slug}`}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 rounded-xl p-2 text-brand-walnut hover:bg-brand-cream ${activeIndex === optionIndex ? 'bg-brand-cream' : ''}`}
              >
                <img src={product.imageRef} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{product.title}</span>
                  <span className="block text-xs text-brand-sage">{product.sku}</span>
                </span>
                <span className="shrink-0 text-sm font-semibold">{formatINR(product.salePrice ?? product.price)}</span>
              </Link>;
            })}
          </>}
          {loading && <p className="px-3 py-2 text-xs text-brand-sage" aria-live="polite">Updating suggestions…</p>}
        </div>
      )}
    </div>
  );
}

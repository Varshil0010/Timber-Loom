'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { useCart } from '@/components/cart/CartContext';
import { useInquiryModal } from '@/components/inquiry/InquiryModalContext';
import ProductWishlistButton from '@/components/wishlist/ProductWishlistButton';
import { formatINR } from '@/lib/format';
import { trackStoreAnalyticsEvent } from '@/lib/store-analytics';
import type { Product } from '@/lib/types';

export default function CuratedCollection({ products }: { products: Product[] }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const touchStart = useRef<number | null>(null);
  const { addItem, openCart } = useCart();
  const { openInquiry } = useInquiryModal();

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const rotate = useCallback((step: number) => {
    setCurrent(index => (index + step + products.length) % products.length);
  }, [products.length]);

  useEffect(() => {
    if (paused || reducedMotion || products.length < 2) return;
    const timer = window.setInterval(() => rotate(1), 5000);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, rotate, products.length]);

  if (!products.length) return null;
  const active = products[current % products.length];
  const previous = products[(current - 1 + products.length) % products.length];
  const next = products[(current + 1) % products.length];
  const items = products.length > 1
    ? [{ product: previous, side: 'left' as const }, { product: active, side: 'center' as const }, { product: next, side: 'right' as const }]
    : [{ product: active, side: 'center' as const }];
  const savings = active.salePrice === null ? 0 : active.price - active.salePrice;
  const activePrice = active.salePrice ?? active.price;
  function beginSwipe(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === 'mouse') return;
    touchStart.current = event.clientX;
  }
  function endSwipe(event: PointerEvent<HTMLElement>) {
    if (touchStart.current === null) return;
    const distance = event.clientX - touchStart.current;
    touchStart.current = null;
    if (Math.abs(distance) > 48) rotate(distance < 0 ? 1 : -1);
  }

  return <section
    aria-labelledby="curated-heading"
    className="curated-showroom overflow-hidden border-y border-brand-border text-brand-walnut"
    onMouseEnter={() => setPaused(true)}
    onMouseLeave={() => setPaused(false)}
    onFocusCapture={() => setPaused(true)}
    onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false); }}
  >
    <div className="mx-auto w-full max-w-[1440px] px-4 py-12 md:px-6 md:py-14">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-sage">Handpicked</p>
        <h2 id="curated-heading" className="mt-2 text-2xl font-bold text-brand-walnut md:text-4xl">The Curated Collection</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm text-brand-walnut/75 md:text-base">Thoughtfully chosen pieces to make every room feel more like home.</p>
      </div>

      <div
        className="curated-showroom-stage relative mx-auto mt-5 max-w-[1080px] touch-pan-y"
        onPointerDown={beginSwipe}
        onPointerUp={endSwipe}
        onPointerCancel={() => { touchStart.current = null; }}
      >
        <div className="curated-showroom-platform" aria-hidden="true" />
        {items.map(({ product, side }) => {
          const transparent = /\.(png|webp)(?:[?#].*)?$/i.test(product.imageRef);
          const art = <img src={product.imageRef} alt={side === 'center' ? product.title : ''} className={`curated-showroom-art ${transparent ? 'curated-showroom-art-transparent' : 'curated-showroom-art-framed'}`} />;
          return <div key={product.id} className={`curated-showroom-slot curated-showroom-slot-${side}`}>
            {side === 'center'
              ? <Link href={`/products/${product.slug}`} aria-label={`View ${product.title}`} className="curated-showroom-image-link">{art}</Link>
              : <button type="button" aria-label={`Show ${product.title}`} onClick={() => setCurrent(index => side === 'left' ? (index - 1 + products.length) % products.length : (index + 1) % products.length)} className="curated-showroom-side-button">{art}</button>}
          </div>;
        })}
      </div>

      <div className="curated-showroom-details mx-auto mt-1 flex max-w-3xl items-center justify-center gap-3 sm:gap-5">
        <button type="button" aria-label="Previous curated product" onClick={() => rotate(-1)} className="curated-showroom-arrow" disabled={products.length < 2}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
        </button>
        <article className="min-w-0 flex-1 rounded-2xl border border-brand-border bg-white/95 p-4 shadow-[0_14px_35px_rgba(62,47,35,.10)] sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 text-left">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand-sage">{active.brand || active.categoryName || 'Curated for you'}</p>
              <h3 className="mt-1 line-clamp-2 text-base font-bold leading-snug text-brand-walnut sm:text-lg">{active.title}</h3>
            </div>
            <ProductWishlistButton product={active} className="shrink-0" />
          </div>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm">
            {active.salePrice !== null && <s className="text-brand-sage">{formatINR(active.price)}</s>}
            <span className="text-lg font-bold text-brand-walnut">{formatINR(activePrice)}</span>
            {active.salePrice !== null && <span className="text-xs font-semibold text-brand-accent">You save {formatINR(savings)}</span>}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => {
              trackStoreAnalyticsEvent({ type: 'inquiry-click', entityId: active.id });
              addItem({ productId: active.id, slug: active.slug, sku: active.sku, title: active.title, imageRef: active.imageRef, unitPrice: activePrice });
              openCart();
            }} className="h-10 rounded-full bg-brand-accent px-4 text-sm font-semibold text-white hover:bg-brand-walnut">Add to Inquiry</button>
            <Link href={`/inquire/${active.id}`} onClick={event => {
              event.preventDefault();
              trackStoreAnalyticsEvent({ type: 'inquiry-click', entityId: active.id });
              openInquiry(active);
            }} className="flex h-10 items-center justify-center rounded-full border border-brand-accent px-4 text-sm font-semibold text-brand-accent hover:bg-brand-cream">Inquire Now</Link>
          </div>
        </article>
        <button type="button" aria-label="Next curated product" onClick={() => rotate(1)} className="curated-showroom-arrow" disabled={products.length < 2}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
        </button>
      </div>
    </div>
  </section>;
}

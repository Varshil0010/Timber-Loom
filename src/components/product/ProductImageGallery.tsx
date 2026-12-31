'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import ProductWishlistButton from '@/components/wishlist/ProductWishlistButton';
import type { Product } from '@/lib/types';

export default function ProductImageGallery({ product }: { product: Product }) {
  const images = product.imageRefs?.length ? product.imageRefs : [product.imageRef];
  const [selected, setSelected] = useState(0);
  const startX = useRef<number | null>(null);
  const stripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const button = stripRef.current?.querySelector<HTMLButtonElement>(`[data-gallery-index="${selected}"]`);
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    button?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  }, [selected]);

  function selectBy(delta: number) {
    setSelected(index => (index + delta + images.length) % images.length);
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (images.length < 2) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); selectBy(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); selectBy(1); }
  }

  function pointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'mouse') return;
    startX.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function pointerUp(event: PointerEvent<HTMLDivElement>) {
    if (startX.current === null) return;
    const distance = event.clientX - startX.current;
    startX.current = null;
    if (Math.abs(distance) > 40) selectBy(distance < 0 ? 1 : -1);
  }

  return <div role="group" aria-label={`${product.title} product images`} tabIndex={0} onKeyDown={onKeyDown} className="min-w-0 outline-offset-4">
    <div className="product-gallery-main group relative aspect-[4/3] overflow-hidden rounded-2xl border border-brand-border bg-brand-cream" onPointerDown={pointerDown} onPointerUp={pointerUp} onPointerCancel={() => { startX.current = null; }}>
      <Image src={images[selected]} alt={`${product.title}${images.length > 1 ? `, image ${selected + 1} of ${images.length}` : ''}`} fill unoptimized sizes="(max-width: 1024px) 100vw, 50vw" className="product-gallery-main-image object-cover" />
      {product.badge && <span className="absolute left-3 top-3 rounded-full bg-brand-accent px-2.5 py-1 text-[11px] font-semibold text-white">{product.badge}</span>}
      <ProductWishlistButton product={product} className="absolute right-3 top-3 z-10" />
    </div>
    {images.length > 1 && <div className="mt-3 flex min-w-0 items-center gap-2">
      <button type="button" aria-label="Previous product image" onClick={() => selectBy(-1)} className="product-gallery-arrow" >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
      </button>
      <div ref={stripRef} className="flex min-w-0 flex-1 gap-2 overflow-x-auto py-1" aria-label="Product image thumbnails">
        {images.map((image, index) => <button key={`${image}-${index}`} type="button" data-gallery-index={index} aria-label={`Show product image ${index + 1}`} aria-pressed={selected === index} onClick={() => setSelected(index)} className={`h-16 w-20 flex-none overflow-hidden rounded-lg border-2 transition-colors sm:h-20 sm:w-24 ${selected === index ? 'border-brand-accent ring-2 ring-brand-accent/20' : 'border-brand-border hover:border-brand-sage'}`}>
          <Image src={image} alt="" width={160} height={120} unoptimized className="h-full w-full object-cover" />
        </button>)}
      </div>
      <button type="button" aria-label="Next product image" onClick={() => selectBy(1)} className="product-gallery-arrow" >
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
      </button>
    </div>}
  </div>;
}

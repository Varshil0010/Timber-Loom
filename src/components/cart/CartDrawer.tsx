'use client';

/** Inquiry list drawer with Escape handling and trapped focus. */
import Link from 'next/link';
import { useEffect, useRef } from 'react';

import { useCart } from '@/components/cart/CartContext';
import { trackStoreAnalyticsEvent } from '@/lib/store-analytics';

export default function CartDrawer() {
  const { items, isOpen, closeCart, setQuantity, removeItem } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { closeCart(); return; }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]:not([aria-disabled="true"]), input:not([disabled]), [tabindex]:not([tabindex="-1"]):not([disabled])');
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => { document.removeEventListener('keydown', onKeyDown); document.body.style.overflow = prevOverflow; };
  }, [isOpen, closeCart]);

  return <>
    <div aria-hidden="true" onClick={closeCart} className={`fixed inset-0 z-40 bg-black/50 transition-opacity motion-reduce:transition-none ${isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`} />
    <div ref={panelRef} role="dialog" aria-modal="true" aria-label="Inquiry list" className={`fixed right-0 top-0 z-50 flex h-full w-[92%] max-w-md flex-col bg-brand-bg shadow-2xl transition-transform duration-300 motion-reduce:transition-none ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
      <header className="flex items-center justify-between border-b border-brand-border px-5 py-4">
        <h2 className="text-lg font-bold text-brand-walnut">Inquiry List <span className="text-sm font-normal text-brand-sage">({items.reduce((n, item) => n + item.quantity, 0)} items)</span></h2>
        <button ref={closeRef} type="button" onClick={closeCart} aria-label="Close inquiry list" className="flex h-11 w-11 items-center justify-center rounded-full text-brand-walnut hover:bg-brand-cream">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </header>
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {items.length === 0 ? <p className="py-10 text-center text-sm text-brand-sage">Your inquiry list is empty. Add a product to start an inquiry.</p> : <ul className="flex flex-col gap-4">
          {items.map(item => <li key={item.productId} className="flex gap-3 border-b border-brand-border pb-4">
            <Link href={`/products/${item.slug ?? item.productId}`} onClick={closeCart} aria-label={`View ${item.title}`} className="shrink-0">
              <img src={item.imageRef} alt={item.title} width={64} height={64} className="h-16 w-16 rounded-md border border-brand-border object-cover" />
            </Link>
            <div className="flex flex-1 flex-col gap-1">
              <Link href={`/products/${item.slug ?? item.productId}`} onClick={closeCart} className="text-sm font-semibold text-brand-walnut hover:text-brand-accent">{item.title}</Link>
              <p className="text-xs text-brand-sage">SKU {item.sku}</p>
              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-full border border-brand-border">
                  <button type="button" aria-label={`Decrease quantity of ${item.title}`} disabled={item.quantity <= 1} onClick={() => setQuantity(item.productId, item.quantity - 1)} className="flex h-9 w-9 items-center justify-center text-brand-walnut enabled:hover:bg-brand-cream disabled:cursor-not-allowed disabled:opacity-40">−</button>
                  <span aria-live="polite" className="min-w-8 text-center text-sm font-semibold">{item.quantity}</span>
                  <button type="button" aria-label={`Increase quantity of ${item.title}`} onClick={() => setQuantity(item.productId, item.quantity + 1)} className="flex h-9 w-9 items-center justify-center text-brand-walnut hover:bg-brand-cream">+</button>
                </div>
                <button type="button" onClick={() => removeItem(item.productId)} aria-label={`Remove ${item.title} from inquiry list`} className="text-xs font-medium text-brand-accent underline-offset-2 hover:underline">Remove</button>
              </div>
            </div>
          </li>)}
        </ul>}
      </div>
      <footer className="border-t border-brand-border px-5 py-4">
        <Link href="/inquire" onClick={() => { closeCart(); if (items.length) trackStoreAnalyticsEvent({ type: 'inquiry-click' }); }} aria-disabled={items.length === 0} tabIndex={items.length ? 0 : -1} className={`flex h-11 items-center justify-center rounded-full text-sm font-semibold text-white ${items.length ? 'bg-brand-accent hover:bg-brand-walnut' : 'pointer-events-none bg-brand-accent/50'}`}>Inquiry</Link>
      </footer>
    </div>
  </>;
}

'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import InquiryForm from '@/components/inquiry/InquiryForm';
import { formatINR } from '@/lib/format';
import type { Product } from '@/lib/types';

interface InquiryModalValue { openInquiry: (product: Product, quantity?: number) => void }
const InquiryModalContext = createContext<InquiryModalValue | null>(null);

export function useInquiryModal() {
  const value = useContext(InquiryModalContext);
  if (!value) throw new Error('useInquiryModal must be used inside InquiryModalProvider');
  return value;
}

export default function InquiryModalProvider({ children }: { children: ReactNode }) {
  const [selection, setSelection] = useState<{ product: Product; quantity: number } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openInquiry = useCallback((product: Product, quantity = 1) => setSelection({ product, quantity }), []);

  useEffect(() => {
    if (!selection) return;
    closeRef.current?.focus();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setSelection(null); };
    document.addEventListener('keydown', onKeyDown);
    return () => { document.body.style.overflow = oldOverflow; document.removeEventListener('keydown', onKeyDown); };
  }, [selection]);

  return <InquiryModalContext.Provider value={{ openInquiry }}>
    {children}
    {selection && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-brand-sage/55 p-3 sm:p-6" onMouseDown={event => { if (event.target === event.currentTarget) setSelection(null); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="inquiry-modal-title" className="relative max-h-[94vh] w-full max-w-6xl overflow-y-auto rounded-3xl border border-brand-border bg-brand-bg p-4 shadow-2xl sm:p-7">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="inquiry-modal-title" className="text-xl font-bold text-brand-walnut sm:text-2xl">Inquire about this product</h2>
          <button ref={closeRef} type="button" aria-label="Close inquiry" onClick={() => setSelection(null)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-cream text-brand-walnut hover:bg-brand-border">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
        </div>
        <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div className="rounded-2xl border border-brand-border bg-white p-5 sm:p-7">
            <img src={selection.product.imageRef} alt={selection.product.title} className="mb-5 aspect-[4/3] w-full rounded-xl object-cover" />
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-sage">SKU {selection.product.sku}</p>
            <h3 className="mt-2 text-2xl font-bold text-brand-walnut">{selection.product.title}</h3>
            <p className="mt-3 text-xl font-semibold text-brand-accent">{formatINR(selection.product.salePrice ?? selection.product.price)}</p>
            {selection.product.color && <p className="mt-3 text-sm text-brand-sage">Colour: {selection.product.color}</p>}
          </div>
          <InquiryForm key={`${selection.product.id}-${selection.quantity}`} kind="single" product={selection.product} initialQuantity={selection.quantity} showProductSummary={false} />
        </div>
      </section>
    </div>}
  </InquiryModalContext.Provider>;
}

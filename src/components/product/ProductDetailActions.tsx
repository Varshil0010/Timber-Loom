'use client';

import Link from 'next/link';
import { useState } from 'react';

import { useCart } from '@/components/cart/CartContext';
import { useInquiryModal } from '@/components/inquiry/InquiryModalContext';
import type { Product } from '@/lib/types';
import { trackStoreAnalyticsEvent } from '@/lib/store-analytics';

const MAX_QUANTITY = 2_147_483_647;

export default function ProductDetailActions({ product }: { product: Product }) {
  const [quantity, setQuantity] = useState('1');
  const { addItem, openCart } = useCart();
  const { openInquiry } = useInquiryModal();
  const parsed = Number(quantity);
  const validQuantity = Number.isSafeInteger(parsed) && parsed >= 1
    ? Math.min(parsed, MAX_QUANTITY)
    : 1;
  const inquiryHref = `/inquire/${product.id}?quantity=${validQuantity}`;
  const effectivePrice = product.salePrice ?? product.price;

  return (
    <div className="mt-7 flex flex-col gap-4">
      <label htmlFor="product-quantity" className="text-sm font-semibold text-brand-walnut">
        Quantity
      </label>
      <input
        id="product-quantity"
        type="number"
        inputMode="numeric"
        min="1"
        max={MAX_QUANTITY}
        step="1"
        value={quantity}
        onChange={event => setQuantity(event.target.value)}
        className="h-12 w-28 rounded-xl border border-brand-border bg-white px-3 text-brand-walnut focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accent"
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            trackStoreAnalyticsEvent({ type: 'inquiry-click', entityId: product.id });
            addItem({
              productId: product.id,
              slug: product.slug,
              sku: product.sku,
              title: product.title,
              imageRef: product.imageRef,
              unitPrice: effectivePrice,
            }, validQuantity);
            openCart();
          }}
          className="h-12 rounded-full bg-brand-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-walnut"
        >
          Add to Inquiry
        </button>
        <Link
          href={inquiryHref}
          onClick={event => { event.preventDefault(); trackStoreAnalyticsEvent({ type: 'inquiry-click', entityId: product.id }); openInquiry(product, validQuantity); }}
          className="flex h-12 items-center justify-center rounded-full border border-brand-accent px-5 text-sm font-semibold text-brand-accent transition-colors hover:bg-brand-cream"
        >
          Inquire Now
        </Link>
      </div>
    </div>
  );
}

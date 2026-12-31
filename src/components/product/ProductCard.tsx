'use client';

/**
 * ProductCard — reusable card used by every product grid section.
 *
 * Badge priority: Sold Out > Sale > New > Best Seller.
 * Pricing: strike-through original + sale price, or a single price.
 * Products can be added to the inquiry list or inquired about directly.
 */
import Link from 'next/link';
import { useCart } from '@/components/cart/CartContext';
import { useInquiryModal } from '@/components/inquiry/InquiryModalContext';
import { formatINR } from '@/lib/format';
import ProductWishlistButton from '@/components/wishlist/ProductWishlistButton';
import type { Product } from '@/lib/types';
import { trackStoreAnalyticsEvent } from '@/lib/store-analytics';

const badgeTone: Record<string, string> = {
  'Sold Out': 'bg-brand-walnut text-white',
  Sale: 'bg-brand-accent text-white',
  New: 'bg-brand-sage text-white',
  'Best Seller': 'bg-white text-brand-walnut border border-brand-border',
};

export default function ProductCard({ product }: { product: Product }) {
  const { addItem, openCart } = useCart();
  const { openInquiry } = useInquiryModal();
  const effectivePrice = product.salePrice ?? product.price;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-brand-border bg-white transition-shadow hover:shadow-md motion-reduce:transition-none">
      <div className="relative aspect-square w-full shrink-0 overflow-hidden">
        <Link href={`/products/${product.slug}`} className="absolute inset-0 block" aria-label={`View ${product.title}`}>
          <img src={product.imageRef} alt={product.title} loading="lazy" className="h-full w-full object-cover transition-transform group-hover:scale-[1.02]" />
        </Link>
        {product.badge && (
          <span
            className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold ${badgeTone[product.badge]}`}
          >
            {product.badge}
          </span>
        )}
        <ProductWishlistButton product={product} className="absolute right-3 top-3 z-10" />
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-brand-walnut">
          <Link href={`/products/${product.slug}`} className="hover:text-brand-accent">
            {product.title}
          </Link>
        </h3>
        <p className="text-xs text-brand-sage">{product.sku}</p>

        <p className="mt-auto flex flex-wrap items-baseline gap-2">
          {product.salePrice !== null && (
            <s className="text-xs text-brand-sage">{formatINR(product.price)}</s>
          )}
          <span className="text-base font-bold text-brand-walnut">
            {formatINR(effectivePrice)}
          </span>
        </p>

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
            });
            openCart();
          }}
          className="mt-1 h-11 w-full rounded-full bg-brand-accent text-sm font-semibold text-white transition-colors hover:bg-brand-walnut"
        >
          Add to Inquiry
        </button>
        <Link href={`/inquire/${product.id}`} onClick={event => { event.preventDefault(); trackStoreAnalyticsEvent({ type: 'inquiry-click', entityId: product.id }); openInquiry(product); }} className="flex h-11 w-full items-center justify-center rounded-full border border-brand-accent text-sm font-semibold text-brand-accent transition-colors hover:bg-brand-cream">Inquire Now</Link>
      </div>
    </article>
  );
}

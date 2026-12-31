'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCart } from '@/components/cart/CartContext';
import { useInquiryModal } from '@/components/inquiry/InquiryModalContext';
import ProductWishlistButton from '@/components/wishlist/ProductWishlistButton';
import { formatINR } from '@/lib/format';
import { trackStoreAnalyticsEvent } from '@/lib/store-analytics';
import type { Product } from '@/lib/types';

export default function SeasonalSaleCard({ product, decorative = false }: { product: Product; decorative?: boolean }) {
  const router = useRouter();
  const { addItem, openCart } = useCart();
  const { openInquiry } = useInquiryModal();
  const price = product.salePrice ?? product.price;
  const inactiveTab = decorative ? -1 : undefined;

  return <article
    role="group"
    aria-label={`View ${product.title}`}
    tabIndex={inactiveTab ?? 0}
    onClick={() => router.push(`/products/${product.slug}`)}
    onKeyDown={event => { if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); router.push(`/products/${product.slug}`); } }}
    className="seasonal-sale-card group relative h-[320px] w-[220px] shrink-0 cursor-pointer overflow-hidden rounded-2xl bg-brand-walnut text-white shadow-md sm:h-[400px] sm:w-[280px]"
  >
    <img src={product.imageRef} alt={decorative ? '' : product.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
    <span className="absolute left-3 top-3 z-10 rounded-full bg-brand-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white">Sale</span>
    <span onClick={event => event.stopPropagation()} className="absolute right-3 top-3 z-20 inline-flex">
      <ProductWishlistButton product={product} tabIndex={inactiveTab} />
    </span>
    <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/90 via-black/65 to-transparent px-4 pb-4 pt-24 sm:px-5 sm:pb-5 sm:pt-28">
      <h3 className="line-clamp-2 min-h-[2.7em] text-base font-bold leading-snug text-white">{product.title}</h3>
      <p className="mt-1 truncate text-xs text-white/75">{product.brand || product.categoryName || 'Timber & Loom'}</p>
      <p className="mt-2 flex items-baseline gap-2"><span className="font-bold text-white">{formatINR(price)}</span><s className="text-xs text-white/70">{formatINR(product.price)}</s></p>
      <div className="seasonal-sale-actions pointer-events-auto mt-3 grid gap-2">
        <button tabIndex={inactiveTab} type="button" onClick={event => {
          event.stopPropagation();
          trackStoreAnalyticsEvent({ type: 'inquiry-click', entityId: product.id });
          addItem({ productId: product.id, slug: product.slug, sku: product.sku, title: product.title, imageRef: product.imageRef, unitPrice: price });
          openCart();
        }} className="h-10 rounded-full bg-brand-accent px-3 text-xs font-semibold text-white hover:bg-brand-walnut">Add to Inquiry</button>
        <Link tabIndex={inactiveTab} href={`/inquire/${product.id}`} onClick={event => {
          event.stopPropagation();
          event.preventDefault();
          trackStoreAnalyticsEvent({ type: 'inquiry-click', entityId: product.id });
          openInquiry(product);
        }} className="flex h-10 items-center justify-center rounded-full border border-white/75 bg-black/20 px-3 text-xs font-semibold text-white hover:bg-white/15">Inquire Now</Link>
      </div>
    </div>
  </article>;
}

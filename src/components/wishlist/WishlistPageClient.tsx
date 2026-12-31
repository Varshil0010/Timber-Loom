'use client';

import Link from 'next/link';
import { useCart } from '@/components/cart/CartContext';
import { useWishlist } from '@/components/wishlist/WishlistContext';
import { formatINR } from '@/lib/format';

export default function WishlistPageClient() {
  const { items, isHydrated, error, removeProduct } = useWishlist();
  const { addItem } = useCart();

  function moveToInquiry(item: (typeof items)[number]) {
    addItem({
      productId: item.id,
      slug: item.slug,
      sku: item.sku,
      title: item.title,
      imageRef: item.imageRef,
      unitPrice: item.salePrice ?? item.price,
    });
    void removeProduct(item.id);
  }

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 md:px-6 md:py-14">
      <h1 className="text-3xl font-bold text-brand-walnut">Your Wishlist</h1>
      {!isHydrated ? (
        <p className="mt-6 text-sm text-brand-sage" role="status">Loading your wishlist…</p>
      ) : items.length === 0 ? (
        <section className="mt-6 rounded-2xl border border-brand-border bg-white p-6">
          <p className="text-brand-sage">Your wishlist is empty.</p>
          <Link href="/collections/sofas" className="mt-4 inline-flex h-11 items-center rounded-full bg-brand-accent px-6 text-sm font-semibold text-white hover:bg-brand-walnut">Browse products</Link>
        </section>
      ) : (
        <>
        {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
        <ul className="mt-6 divide-y divide-brand-border rounded-2xl border border-brand-border bg-white px-4 sm:px-6">
          {items.map(item => (
            <li key={item.id} className="flex flex-wrap items-center gap-4 py-5 sm:flex-nowrap">
              <Link href={`/products/${item.slug}`} aria-label={`View ${item.title}`} className="shrink-0">
                <img src={item.imageRef} alt={item.title} className="h-24 w-24 rounded-xl object-cover sm:h-28 sm:w-28" />
              </Link>
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold text-brand-walnut"><Link href={`/products/${item.slug}`} className="hover:text-brand-accent">{item.title}</Link></h2>
                <p className="mt-1 text-sm text-brand-sage">SKU {item.sku}</p>
                <p className="mt-2 font-bold text-brand-walnut">{formatINR(item.salePrice ?? item.price)}</p>
              </div>
              <button type="button" onClick={() => moveToInquiry(item)} className="h-11 w-full shrink-0 rounded-full bg-brand-accent px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-walnut sm:w-auto">Move to Inquiry</button>
            </li>
          ))}
        </ul>
        </>
      )}
    </main>
  );
}

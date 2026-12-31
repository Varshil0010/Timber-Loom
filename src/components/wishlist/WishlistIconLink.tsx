'use client';

import Link from 'next/link';
import { useWishlist } from '@/components/wishlist/WishlistContext';

export default function WishlistIconLink({ className = '' }: { className?: string }) {
  const { count } = useWishlist();
  return (
    <Link href="/wishlist" className={`relative flex h-11 w-11 items-center justify-center rounded-xl border border-brand-border bg-brand-cream text-brand-walnut transition-colors hover:bg-white ${className}`} aria-label={`Wishlist, ${count} ${count === 1 ? 'item' : 'items'}`}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20s-7-4.6-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.4-9 9-9 9Z" />
      </svg>
      <span aria-hidden="true" className="pointer-events-none absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-accent px-1 text-[11px] font-semibold text-white">{count}</span>
    </Link>
  );
}

'use client';

import { useWishlist } from '@/components/wishlist/WishlistContext';
import type { Product } from '@/lib/types';

export default function ProductWishlistButton({ product, className = '', tabIndex }: { product: Product; className?: string; tabIndex?: number }) {
  const { hasProduct, toggleProduct, error } = useWishlist();
  const saved = hasProduct(product.id);
  return (
    <span className={`inline-flex ${className}`}>
      <span className="relative inline-flex">
        <button
          tabIndex={tabIndex}
          type="button"
          aria-label={saved ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
          aria-pressed={saved}
          onClick={() => void toggleProduct(product)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-border bg-white/95 text-brand-accent shadow-sm transition-colors hover:bg-brand-cream focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accent"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 20s-7-4.6-9-9a5 5 0 0 1 9-3 5 5 0 0 1 9 3c-2 4.4-9 9-9 9Z" />
          </svg>
        </button>
        {error && <span role="alert" className="absolute right-0 top-full z-30 mt-1 w-52 rounded-lg bg-white p-2 text-left text-xs text-red-700 shadow-lg">{error}</span>}
      </span>
    </span>
  );
}

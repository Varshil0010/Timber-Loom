'use client';

/**
 * CartIconButton — header cart control with a live item-count chip.
 * Opens the cart drawer via CartContext.
 */
import { useCart } from '@/components/cart/CartContext';

const base =
  'relative flex h-11 w-11 items-center justify-center rounded-xl border border-brand-border bg-brand-cream text-brand-walnut transition-colors hover:bg-white';

export default function CartIconButton({ justify = '' }: { justify?: string }) {
  const { count, openCart } = useCart();
  const label = `Inquiry list, ${count} ${count === 1 ? 'item' : 'items'}`;

  return (
    <button
      type="button"
      aria-label={label}
      onClick={openCart}
      className={justify ? `${base} ${justify}` : base}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 4h2l2.4 12.2a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 8H6" />
        <circle cx="10" cy="20" r="1.4" />
        <circle cx="18" cy="20" r="1.4" />
      </svg>
      <span
        aria-hidden="true"
        className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-accent px-1 text-[11px] font-semibold text-white"
      >
        {count}
      </span>
    </button>
  );
}

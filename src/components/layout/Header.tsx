'use client';

/**
 * Header — brand row with logo, decorative search, and account icons.
 *
 * Layout (plan §4.2):
 *  - ≥768px: logo left · centred search · icon rail right, with the desktop
 *    navigation row (MegaMenu) directly beneath.
 *  - <768px : hamburger left · logo centre · cart right; search drops to its
 *    own row beneath the logo row; the hamburger opens MobileMenu (§4.3).
 *
 * Client component because it owns the mobile-menu open state; all data
 * (nav items) arrives as serializable props from the server page.
 */
import { useState } from 'react';
import Link from 'next/link';

import CartIconButton from '@/components/cart/CartIconButton';
import WishlistIconLink from '@/components/wishlist/WishlistIconLink';
import AccountLink from '@/components/customer/AccountLink';
import MegaMenu from '@/components/layout/MegaMenu';
import MobileMenu from '@/components/layout/MobileMenu';
import SearchBar from '@/components/layout/SearchBar';
import type { NavItem } from '@/lib/types';

const iconBtn =
  'relative flex h-11 w-11 items-center justify-center rounded-xl border border-brand-border bg-brand-cream text-brand-walnut transition-colors hover:bg-white';

/** Timber & Loom mark + wordmark, links home. */
function Logo() {
  return (
    <Link
      href="/"
      aria-label="Timber & Loom — home"
      className="flex items-center gap-2.5"
    >
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" className="shrink-0">
        <rect width="40" height="40" rx="6" fill="#C0622E" />
        <path d="M9 13h22M9 20h22M9 27h22" stroke="#FAF7F2" strokeWidth="2" strokeLinecap="round" />
        <path d="M14 9v22M26 9v22" stroke="#7A8B6F" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-bold tracking-tight text-brand-walnut">
          Timber &amp; Loom
        </span>
        <span className="mt-1 hidden text-[10px] font-medium tracking-[0.18em] text-brand-sage sm:block">
          FURNITURE
        </span>
      </span>
    </Link>
  );
}

export default function Header({ navItems }: { navItems: NavItem[] }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <header className="rounded-t-[1.8rem] border-b border-brand-border bg-brand-cream">
        <div className="mx-auto max-w-[1440px] px-4 md:px-6">
          {/* ── Mobile row: hamburger · logo · cart ─────────────────────── */}
          <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 py-2 lg:hidden">
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen(true)}
              className={`${iconBtn} justify-self-start`}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div className="justify-self-start">
              <Logo />
            </div>

            <div className="flex items-center justify-self-end gap-1">
              <WishlistIconLink />
              <AccountLink />
              <CartIconButton />
            </div>
          </div>

          {/* ── Mobile search row ───────────────────────────────────────── */}
          <div className="pb-3 lg:hidden">
            <SearchBar />
          </div>

          {/* ── Desktop row: logo · search · icon rail ──────────────────── */}
          <div className="hidden items-center gap-8 py-3 lg:flex">
            <Logo />

            <div className="mx-auto w-full max-w-xl">
              <SearchBar />
            </div>

            <nav aria-label="Account and shopping" className="flex items-center gap-1">
              {/* Track delivery */}
              <WishlistIconLink />

              {/* Account */}
              <AccountLink />

              {/* Cart — opens the drawer */}
              <CartIconButton />
            </nav>
          </div>
        </div>

        {/* Desktop navigation row */}
        <MegaMenu items={navItems} />
      </header>

      {/* Mobile slide-in menu */}
      <div id="mobile-menu">
        <MobileMenu open={menuOpen} items={navItems} onClose={() => setMenuOpen(false)} />
      </div>
    </>
  );
}

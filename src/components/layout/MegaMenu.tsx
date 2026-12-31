'use client';

/**
 * MegaMenu — desktop navigation row (hidden below 768px).
 *
 * Items with subcategories render a button with a chevron; hover or keyboard
 * focus opens a full-width panel with up to three columns of links plus a
 * promo tile on the right. Escape and outside-click close the panel.
 * "Sale" renders in the accent colour; plain items are ordinary links.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

import type { NavItem } from '@/lib/types';
import { trackStoreAnalyticsEvent } from '@/lib/store-analytics';

export default function MegaMenu({ items }: { items: NavItem[] }) {
  const [openSlug, setOpenSlug] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelScheduledClose = useCallback(() => {
    if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  }, []);

  const close = useCallback(() => {
    cancelScheduledClose();
    setOpenSlug(null);
  }, [cancelScheduledClose]);

  const scheduleClose = useCallback(() => {
    cancelScheduledClose();
    closeTimerRef.current = setTimeout(() => {
      const nav = navRef.current;
      if (!nav?.matches(':hover') && !nav?.contains(document.activeElement)) setOpenSlug(null);
      closeTimerRef.current = null;
    }, 250);
  }, [cancelScheduledClose]);

  const openItem = items.find(i => i.slug === openSlug && i.hasMenu) ?? null;

  // Close on Escape and on any click/tap outside the nav.
  useEffect(() => {
    if (!openSlug) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenSlug(null);
    };
    const onPointer = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenSlug(null);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [close, openSlug]);

  useEffect(() => () => cancelScheduledClose(), [cancelScheduledClose]);

  return (
    <nav
      ref={navRef}
      aria-label="Main"
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) scheduleClose(); }}
      className="relative hidden bg-brand-cream pb-3 lg:block"
    >
      <div className="mx-auto max-w-[1440px] px-4" onMouseLeave={scheduleClose}>
        <ul className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-2">
          {items.map(item => {
            const isOpen = openSlug === item.slug;

            const triggerClass = `flex min-h-9 items-center gap-1 whitespace-nowrap rounded-full border border-brand-border bg-brand-bg px-2.5 text-xs font-medium transition-colors xl:px-3 xl:text-sm ${
              item.isAccent ? 'text-brand-accent' : 'text-brand-walnut'
            } hover:bg-brand-cream`;

            return (
              <li
                key={item.slug}
                className="flex items-stretch"
                onMouseEnter={() => { cancelScheduledClose(); setOpenSlug(item.hasMenu ? item.slug : null); }}
                onFocus={() => { cancelScheduledClose(); setOpenSlug(item.hasMenu ? item.slug : null); }}
              >
                {item.hasMenu && item.slug === 'sale' ? (
                  <div className={`flex min-h-9 items-stretch overflow-hidden rounded-full border border-brand-border bg-brand-bg text-xs font-medium transition-colors xl:text-sm ${item.isAccent ? 'text-brand-accent' : 'text-brand-walnut'}`}>
                    <a href="/sale" onClick={() => { close(); trackStoreAnalyticsEvent({ type: 'category-click', categorySlug: item.slug }); }} className="flex items-center whitespace-nowrap px-2.5 hover:bg-brand-cream xl:px-3">{item.label}</a>
                    <button
                      type="button"
                      aria-label={`${isOpen ? 'Close' : 'Open'} Sale menu`}
                      aria-expanded={isOpen}
                      aria-haspopup="true"
                      onClick={() => setOpenSlug(isOpen ? null : item.slug)}
                      onKeyDown={e => e.key === 'Escape' && close()}
                      className="flex items-center px-2 hover:bg-brand-cream"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true" className={`transition-transform motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}>
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </button>
                  </div>
                ) : item.hasMenu ? (
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    onClick={() => setOpenSlug(isOpen ? null : item.slug)}
                    onKeyDown={e => e.key === 'Escape' && close()}
                    className={triggerClass}
                  >
                    {item.label}
                    <svg
                      width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"
                      className={`mt-0.5 transition-transform motion-reduce:transition-none ${isOpen ? 'rotate-180' : ''}`}
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>
                ) : (
                  <a href={item.href} onClick={() => { close(); trackStoreAnalyticsEvent({ type: 'category-click', categorySlug: item.slug }); }} className={triggerClass}>
                    {item.label}
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        {/* Full-width drop-down panel */}
        {openItem && openItem.columns && (
          <div onMouseEnter={cancelScheduledClose} className="absolute inset-x-0 top-full z-30 border-t border-brand-border bg-white shadow-xl before:absolute before:-top-3 before:left-0 before:right-0 before:h-3 before:content-['']">
            <div className="mx-auto flex max-w-[1440px] gap-10 px-6 py-8">
              <div className="grid flex-1 grid-cols-3 gap-x-8 gap-y-2">
                {openItem.columns.map((column, ci) => (
                  <ul key={ci} className="flex flex-col">
                    {column.items.map(sub => (
                      <li key={sub.slug}>
                        <a
                          href={`/collections/${sub.slug}`}
                          onClick={() => trackStoreAnalyticsEvent({ type: 'category-click', categorySlug: sub.slug })}
                          className={`block py-1 text-sm hover:text-brand-accent ${
                            sub.isBold
                              ? 'mt-2 font-bold text-brand-walnut'
                              : 'text-brand-walnut/80'
                          }`}
                        >
                          {sub.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                ))}
              </div>

              {/* Promo tile */}
              {openItem.promo && (
                <a
                  href={openItem.promo.href}
                  onClick={() => { close(); trackStoreAnalyticsEvent({ type: 'category-click', categorySlug: openItem.slug }); }}
              className="group block w-64 shrink-0 overflow-hidden rounded-2xl border border-brand-border bg-brand-bg"
                >
                  <img
                    src={openItem.promo.image}
                    alt={openItem.promo.imageAlt}
                    loading="lazy"
                    className="h-32 w-full object-cover"
                  />
                  <div className="flex flex-col gap-2 p-4">
                    <span className="text-sm font-bold text-brand-walnut">{openItem.promo.title}</span>
                    <span className="text-sm font-semibold text-brand-accent group-hover:underline">
                      {openItem.promo.cta} →
                    </span>
                  </div>
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

'use client';

/**
 * MobileMenu — slide-in left panel opened by the header hamburger.
 *
 * Parent items with subcategories become accordions (aria-expanded); plain
 * items are simple links. No promo tile on mobile. Escape and overlay click
 * close the panel, and focus starts on the close button.
 */
import { useEffect, useRef, useState } from 'react';

import type { NavItem } from '@/lib/types';
import { trackStoreAnalyticsEvent } from '@/lib/store-analytics';

interface MobileMenuProps {
  open: boolean;
  items: NavItem[];
  onClose: () => void;
}

export default function MobileMenu({ open, items, onClose }: MobileMenuProps) {
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <>
      <div aria-hidden="true" onClick={onClose} className="fixed inset-0 z-40 bg-black/50" />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
        className="fixed left-0 top-0 z-50 h-full w-[85%] max-w-sm overflow-y-auto bg-brand-bg shadow-2xl motion-safe:animate-[mobile-menu-in_220ms_ease-out]"
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-brand-border bg-brand-bg px-4 py-3">
          <span className="text-sm font-bold text-brand-walnut">Menu</span>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="flex h-11 w-11 items-center justify-center rounded-full text-brand-walnut hover:bg-brand-cream"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <nav aria-label="Main" className="px-2 py-2">
          <ul className="flex flex-col">
            {items.map(item => {
              const expanded = expandedSlug === item.slug;

              return (
                <li key={item.slug}>
                  {item.hasMenu && item.columns && item.slug === 'sale' ? (
                    <>
                      <div className="flex items-center gap-1">
                        <a href="/sale" onClick={() => { onClose(); trackStoreAnalyticsEvent({ type: 'category-click', categorySlug: item.slug }); }} className="flex min-h-11 flex-1 items-center rounded-lg px-3 text-sm font-medium text-brand-accent hover:bg-brand-cream">{item.label}</a>
                        <button
                          type="button"
                          aria-label={`${expanded ? 'Close' : 'Open'} Sale menu`}
                          aria-expanded={expanded}
                          aria-controls={`mm-${item.slug}`}
                          onClick={() => setExpandedSlug(expanded ? null : item.slug)}
                          className="flex h-11 w-11 items-center justify-center rounded-lg text-brand-accent hover:bg-brand-cream"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true" className={`transition-transform motion-reduce:transition-none ${expanded ? 'rotate-180' : ''}`}>
                            <path d="m6 9 6 6 6-6" />
                          </svg>
                        </button>
                      </div>
                      <div id={`mm-${item.slug}`} hidden={!expanded} className="pb-2 pl-4">
                        <a href={item.href} onClick={() => { onClose(); trackStoreAnalyticsEvent({ type: 'category-click', categorySlug: item.slug }); }} className="block py-2 text-sm font-bold text-brand-accent">Shop all {item.label}</a>
                        {item.columns.map((column, ci) => <ul key={ci} className="flex flex-col border-l border-brand-border pl-3">
                          {column.items.map(sub => <li key={sub.slug}><a href={`/collections/${sub.slug}`} onClick={() => { onClose(); trackStoreAnalyticsEvent({ type: 'category-click', categorySlug: sub.slug }); }} className={`block py-2 text-sm ${sub.isBold ? 'font-bold text-brand-walnut' : 'text-brand-walnut/80'}`}>{sub.name}</a></li>)}
                        </ul>)}
                      </div>
                    </>
                  ) : item.hasMenu && item.columns ? (
                    <>
                      <button
                        type="button"
                        aria-expanded={expanded}
                        aria-controls={`mm-${item.slug}`}
                        onClick={() => setExpandedSlug(expanded ? null : item.slug)}
                        className={`flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left text-sm font-medium ${
                          item.isAccent ? 'text-brand-accent' : 'text-brand-walnut'
                        } hover:bg-brand-cream`}
                      >
                        {item.label}
                        <svg
                          width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                          strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"
                          className={`transition-transform motion-reduce:transition-none ${expanded ? 'rotate-180' : ''}`}
                        >
                          <path d="m6 9 6 6 6-6" />
                        </svg>
                      </button>
                      <div id={`mm-${item.slug}`} hidden={!expanded} className="pb-2 pl-4">
                        <a
                          href={item.href}
                          onClick={() => { onClose(); trackStoreAnalyticsEvent({ type: 'category-click', categorySlug: item.slug }); }}
                          className="block py-2 text-sm font-bold text-brand-accent"
                        >
                          Shop all {item.label}
                        </a>
                        {item.columns.map((column, ci) => (
                          <ul key={ci} className="flex flex-col border-l border-brand-border pl-3">
                            {column.items.map(sub => (
                              <li key={sub.slug}>
                                <a
                                  href={`/collections/${sub.slug}`}
                                  onClick={() => { onClose(); trackStoreAnalyticsEvent({ type: 'category-click', categorySlug: sub.slug }); }}
                                  className={`block py-2 text-sm ${
                                    sub.isBold
                                      ? 'font-bold text-brand-walnut'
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
                    </>
                  ) : (
                    <a
                      href={item.href}
                      onClick={() => { onClose(); trackStoreAnalyticsEvent({ type: 'category-click', categorySlug: item.slug }); }}
                      className={`flex min-h-11 items-center rounded-lg px-3 text-sm font-medium ${
                        item.isAccent ? 'text-brand-accent' : 'text-brand-walnut'
                      } hover:bg-brand-cream`}
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </>
  );
}

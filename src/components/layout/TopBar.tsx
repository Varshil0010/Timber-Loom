/**
 * TopBar — terracotta strip above the header.
 *
 * Content comes from src/data/site.json (topBar block) — no copy is
 * hard-coded here. Desktop shows one row of three columns; mobile stacks
 * the same three messages at a smaller size (never hidden).
 */
import siteData from '@/data/site.json';
import type { SiteConfig } from '@/lib/types';

const site = siteData as SiteConfig;

export default function TopBar() {
  const { phone, hours, freeShipping, tagline } = site.topBar;

  return (
    <div className="border-b border-brand-border bg-brand-cream text-brand-walnut">
      {/* Mobile: stacked, compact */}
      <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-0.5 px-4 py-1 text-center text-[10px] leading-snug md:hidden">
        <p>{phone}</p>
        <p>{freeShipping}</p>
        <p>{tagline}</p>
      </div>

      {/* Desktop: single row of three columns */}
      <div className="mx-auto hidden max-w-[1440px] grid-cols-3 items-center gap-4 px-6 py-1 text-[11px] md:grid">
        <p className="text-left">
          {phone} · {hours}
        </p>
        <p className="text-center">{freeShipping}</p>
        <p className="text-right">{tagline}</p>
      </div>
    </div>
  );
}

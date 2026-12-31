/**
 * CollectionBanner — full-width promotional banner (plan §4.8) with a
 * background image, headline, sub-copy and CTA. Copy and imagery come from
 * src/data/promotions.json (collectionBanner).
 */
import promotionsData from '@/data/promotions.json';
import type { PromotionsConfig } from '@/lib/types';

const promotions = promotionsData as PromotionsConfig;

export default function CollectionBanner() {
  const banner = promotions.collectionBanner;

  return (
    <section aria-labelledby="collection-banner-heading" className="relative">
      <img
        src={banner.image}
        alt={banner.imageAlt}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="relative bg-black/45">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start gap-3 px-4 py-16 md:px-6 md:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/85">
            {banner.eyebrow}
          </p>
          <h2 id="collection-banner-heading" className="max-w-2xl text-2xl font-bold text-white md:text-4xl">
            {banner.headline}
          </h2>
          <p className="max-w-xl text-sm text-white/85 md:text-base">{banner.subCopy}</p>
          <a
            href={banner.ctaHref}
            className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-white px-6 text-sm font-semibold text-brand-walnut transition-colors hover:bg-brand-accent hover:text-white"
          >
            {banner.cta}
          </a>
        </div>
      </div>
    </section>
  );
}

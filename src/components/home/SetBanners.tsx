/**
 * SetBanners — four furniture-set banners (plan §4.12): background image,
 * set name and CTA. Content comes from src/data/promotions.json (setBanners).
 */
import promotionsData from '@/data/promotions.json';
import type { PromotionsConfig } from '@/lib/types';

const promotions = promotionsData as PromotionsConfig;

export default function SetBanners() {
  return (
    <section aria-label="Furniture sets" className="mx-auto max-w-[1440px] px-4 py-12 md:px-6">
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4 md:gap-6">
        {promotions.setBanners.map(banner => (
          <li key={banner.id}>
            <a href={banner.href} className="group relative block overflow-hidden rounded-xl border border-brand-border">
              <img
                src={banner.image}
                alt={banner.imageAlt}
                loading="lazy"
                className="h-56 w-full object-cover transition-transform group-hover:scale-105 motion-reduce:transition-none"
              />
              <span className="absolute inset-0 bg-black/35" aria-hidden="true" />
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
                <span className="text-base font-bold text-white">{banner.name}</span>
                <span className="text-sm font-semibold text-white underline-offset-4 group-hover:underline">
                  {banner.cta} →
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

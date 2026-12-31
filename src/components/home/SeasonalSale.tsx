/**
 * SeasonalSale — rich dark-green promotional panel (plan §4.5).
 * Copy comes from src/data/promotions.json (seasonalSale); the four featured
 * product cards are passed in from the server page (SQL Server / JSON).
 */
import promotionsData from '@/data/promotions.json';
import SeasonalSaleCard from '@/components/home/SeasonalSaleCard';
import TrustBadges from '@/components/home/TrustBadges';
import type { Product, PromotionsConfig } from '@/lib/types';

const promotions = promotionsData as PromotionsConfig;

export default function SeasonalSale({ products }: { products: Product[] }) {
  const sale = promotions.seasonalSale;

  return (
    <section aria-labelledby="seasonal-sale-heading" className="border-y border-brand-border bg-brand-cream text-brand-walnut">
      <div className="mx-auto max-w-[1440px] px-4 py-12 md:px-6 md:py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-sage">{sale.eyebrow}</p>
        <h2 id="seasonal-sale-heading" className="mt-2 max-w-2xl text-2xl font-bold text-brand-walnut md:text-4xl">
          {sale.headline}
        </h2>
        <p className="mt-3 max-w-xl text-sm text-brand-walnut/75 md:text-base">{sale.subCopy}</p>

        <a
          href={sale.ctaHref}
          className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-brand-accent px-6 text-sm font-semibold text-white transition-colors hover:bg-brand-walnut"
        >
          {sale.cta} →
        </a>

        <div className="mt-8">
          <TrustBadges tone="dark" />
        </div>

        {products.length > 0 && <div className="seasonal-sale-viewport mt-8" aria-label="Sale products">
          <div className="seasonal-sale-track">
            <ul className="seasonal-sale-group" aria-label="Sale products">
              {products.slice(0, 10).map(product => <li key={product.id}><SeasonalSaleCard product={product} /></li>)}
            </ul>
            <ul className="seasonal-sale-group" aria-hidden="true">
              {products.slice(0, 10).map(product => <li key={`duplicate-${product.id}`}><SeasonalSaleCard product={product} decorative /></li>)}
            </ul>
          </div>
        </div>}
      </div>
    </section>
  );
}

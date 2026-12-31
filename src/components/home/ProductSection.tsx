/**
 * ProductSection — generic section shell: eyebrow + heading + product grid.
 * Shared by Curated Collection, Best Sellers, New Arrivals and Top Picks.
 * Cards render their own badge (Sold Out > Sale > New > Best Seller).
 */
import ProductCard from '@/components/product/ProductCard';
import type { Product } from '@/lib/types';

interface ProductSectionProps {
  eyebrow?: string;
  heading: string;
  products: Product[];
}

export default function ProductSection({ eyebrow, heading, products }: ProductSectionProps) {
  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 md:px-6">
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-sage">{eyebrow}</p>
      )}
      <h2 className="mt-1 text-2xl font-bold text-brand-walnut md:text-3xl">{heading}</h2>

      <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {products.map(p => (
          <li key={p.id}>
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/**
 * TopPicks — section heading + 6 product cards (plan §4.13).
 * Thin wrapper over ProductSection for grid/heading consistency.
 */
import ProductSection from '@/components/home/ProductSection';
import type { Product } from '@/lib/types';

export default function TopPicks({ products }: { products: Product[] }) {
  return (
    <ProductSection eyebrow="Loved by Customers" heading="Top Picks" products={products} />
  );
}

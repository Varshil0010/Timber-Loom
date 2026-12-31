import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { connection } from 'next/server';

import ProductDetailActions from '@/components/product/ProductDetailActions';
import StoreAnalyticsTracker from '@/components/analytics/StoreAnalyticsTracker';
import ProductCard from '@/components/product/ProductCard';
import ProductImageGallery from '@/components/product/ProductImageGallery';
import { formatINR } from '@/lib/format';
import { getProductById, getProductBySlug, getRelatedProducts } from '@/lib/queries/products';
import type { Product } from '@/lib/types';

export const instant = false;

function ProductDetails({ product }: { product: Product }) {
  const details = [
    ['Brand', product.brand],
    ['Color', product.color],
    ['Product type', product.productType],
    ['Category', product.categoryName],
  ].filter((detail): detail is [string, string] => Boolean(detail[1]?.trim()));
  const hasDescription = Boolean(product.description?.trim());

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-brand-sage">
        <ol className="flex flex-wrap items-center gap-2">
          <li><Link href="/" className="hover:text-brand-accent">Home</Link></li>
          <li aria-hidden="true">/</li>
          {product.categorySlug && <>
            <li><Link href={`/collections/${product.categorySlug}`} className="hover:text-brand-accent">{product.categoryName || product.categorySlug}</Link></li>
            <li aria-hidden="true">/</li>
          </>}
          <li aria-current="page" className="text-brand-walnut">{product.title}</li>
        </ol>
      </nav>

      <section className="grid gap-7 lg:grid-cols-2 lg:items-start lg:gap-12" aria-labelledby="product-title">
        <ProductImageGallery key={product.id} product={product} />
        <div className="rounded-2xl border border-brand-border bg-white p-5 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-sage">{product.sku}</p>
          <h1 id="product-title" className="mt-2 text-3xl font-bold leading-tight text-brand-walnut md:text-4xl">{product.title}</h1>
          <div className="mt-5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            {product.salePrice !== null && <s className="text-sm text-brand-sage">{formatINR(product.price)}</s>}
            <p className="text-2xl font-bold text-brand-walnut">{formatINR(product.salePrice ?? product.price)}</p>
            {product.salePrice !== null && <span className="text-sm font-medium text-brand-accent">Sale price</span>}
          </div>
          <p className={`mt-4 text-sm font-semibold ${product.stock > 0 ? 'text-brand-sage' : 'text-brand-accent'}`}>
            {product.stock > 0 ? `In stock (${product.stock})` : 'Sold out'}
          </p>
          {hasDescription && <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-brand-walnut/80">{product.description}</p>}
          {details.length > 0 && <dl className="mt-6 grid gap-3 border-t border-brand-border pt-5 sm:grid-cols-2">
            {details.map(([label, value]) => <div key={label}>
              <dt className="text-xs font-semibold uppercase tracking-wide text-brand-sage">{label}</dt>
              <dd className="mt-1 text-sm text-brand-walnut">{value}</dd>
            </div>)}
          </dl>}
          <ProductDetailActions product={product} />
        </div>
      </section>
    </>
  );
}

async function ProductContent({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const product = /^\d+$/.test(slug) ? await getProductById(Number(slug)) : await getProductBySlug(slug);
  if (!product) notFound();
  const related = await getRelatedProducts(product, 4);

  return <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 md:px-6 md:py-12">
    <StoreAnalyticsTracker event={{ type: 'product-view', entityId: product.id }} />
    <ProductDetails product={product} />
    {related.length > 0 && <section className="mt-14 border-t border-brand-border pt-10" aria-labelledby="related-products-title">
      <div className="mb-6 flex items-end justify-between gap-4">
        <h2 id="related-products-title" className="text-2xl font-bold text-brand-walnut md:text-3xl">You May Also Like</h2>
        {product.categorySlug && <Link href={`/collections/${product.categorySlug}`} className="text-sm font-semibold text-brand-accent hover:underline">View category</Link>}
      </div>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
        {related.map(item => <li key={item.id}><ProductCard product={item} /></li>)}
      </ul>
    </section>}
  </main>;
}

export default function ProductPage({ params }: PageProps<'/products/[slug]'>) {
  return <Suspense fallback={<main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-12 text-sm text-brand-sage" aria-label="Loading product details">Loading product…</main>}>
    <ProductContent params={params} />
  </Suspense>;
}

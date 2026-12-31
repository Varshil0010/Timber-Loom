import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import InquiryForm from '@/components/inquiry/InquiryForm';
import { formatINR } from '@/lib/format';
import { getProductById } from '@/lib/queries/products';
import siteData from '@/data/site.json';
import type { SiteConfig } from '@/lib/types';

export const metadata = { title: 'Product Inquiry | Timber & Loom' };
const site = siteData as SiteConfig;

async function ProductInquiryContent({ params, searchParams }: { params: Promise<{ productId: string }>; searchParams: Promise<{ quantity?: string }> }) {
  const { productId: rawId } = await params;
  const { quantity: rawQuantity } = await searchParams;
  const productId = Number(rawId);
  if (!Number.isSafeInteger(productId) || productId < 1) notFound();
  const requestedQuantity = Number(rawQuantity ?? 1);
  const initialQuantity = Number.isSafeInteger(requestedQuantity) && requestedQuantity >= 1 && requestedQuantity <= 2_147_483_647
    ? requestedQuantity
    : 1;
  const product = await getProductById(productId);
  if (!product) notFound();

  return <main className="mx-auto max-w-6xl flex-1 px-4 py-10 md:py-16">
    <Link href="/" className="text-sm font-semibold text-brand-accent hover:underline">← Continue browsing</Link>
    <h1 className="mb-6 mt-3 text-3xl font-bold text-brand-walnut">Inquire About This Product</h1>
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)] lg:items-start">
      <section className="overflow-hidden rounded-2xl border border-brand-border bg-brand-cream shadow-sm">
        <img src={product.imageRef} alt={product.title} className="aspect-[4/3] w-full object-cover sm:aspect-[16/10]" />
        <div className="p-5 sm:p-7">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-sage">SKU {product.sku}</p>
          <h2 className="mt-2 text-2xl font-bold text-brand-walnut">{product.title}</h2>
          <p className="mt-3 text-xl font-semibold text-brand-accent">{formatINR(product.salePrice ?? product.price)}</p>
          {product.stock <= 0 && <p className="mt-2 text-sm font-medium text-brand-accent">Currently sold out; you can still inquire.</p>}
          <ul className="mt-6 grid gap-3 border-t border-brand-border pt-5 text-sm text-brand-walnut sm:grid-cols-3">
            <li><span className="block font-semibold">Shipping</span><span className="text-brand-sage">{site.topBar.freeShipping}</span></li>
            <li><span className="block font-semibold">Quick response</span><span className="text-brand-sage">Our team will follow up</span></li>
            <li><span className="block font-semibold">Secure details</span><span className="text-brand-sage">Used only to respond to your inquiry</span></li>
          </ul>
        </div>
      </section>
      <InquiryForm kind="single" product={product} initialQuantity={initialQuantity} />
    </div>
  </main>;
}

export default function ProductInquiryPage({ params, searchParams }: PageProps<'/inquire/[productId]'>) {
  return <Suspense fallback={<main className="mx-auto max-w-2xl px-4 py-10 text-sm text-brand-sage">Loading product…</main>}>
    <ProductInquiryContent params={params} searchParams={searchParams} />
  </Suspense>;
}

'use client';

import Link from 'next/link';

import InquiryForm from '@/components/inquiry/InquiryForm';
import { useCart } from '@/components/cart/CartContext';

export default function InquiryListClient() {
  const { items, isHydrated, clearItems } = useCart();
  return <main className="mx-auto max-w-6xl flex-1 px-4 py-10 md:py-16">
    <Link href="/" className="text-sm font-semibold text-brand-accent hover:underline">← Continue browsing</Link>
    <h1 className="mb-6 mt-3 text-3xl font-bold text-brand-walnut">Send an Inquiry</h1>
    {!isHydrated ? <p className="py-6 text-sm text-brand-sage" role="status">Loading your inquiry list…</p> : <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.9fr)] lg:items-start">
      <section className="rounded-2xl border border-brand-border bg-brand-cream p-5 shadow-sm sm:p-7" aria-labelledby="inquiry-items-title">
        <h2 id="inquiry-items-title" className="text-xl font-bold text-brand-walnut">Selected products</h2>
        <p className="mt-1 text-sm text-brand-sage">Review the pieces you would like to know more about.</p>
        {items.length === 0 ? <p className="mt-6 text-sm text-brand-sage">Your inquiry list is empty.</p> : <ul className="mt-5 divide-y divide-brand-border">
          {items.map(item => <li key={item.productId} className="flex items-center gap-4 py-4">
            <Link href={`/products/${item.slug ?? item.productId}`} aria-label={`View ${item.title}`} className="shrink-0">
              <img src={item.imageRef} alt={item.title} className="h-24 w-24 rounded-xl object-cover sm:h-28 sm:w-28" />
            </Link>
            <div className="min-w-0 flex-1"><h3 className="font-semibold text-brand-walnut"><Link href={`/products/${item.slug ?? item.productId}`} className="hover:text-brand-accent">{item.title}</Link></h3><p className="mt-1 text-sm text-brand-sage">SKU {item.sku}</p></div>
            <span className="shrink-0 rounded-full bg-brand-cream px-3 py-1.5 text-sm font-semibold text-brand-walnut">Qty {item.quantity}</span>
          </li>)}
        </ul>}
      </section>
      <InquiryForm kind="list" items={items} onSaved={clearItems} />
    </div>}
  </main>;
}

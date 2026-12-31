import Link from 'next/link';
import { redirect } from 'next/navigation';
import AdminHeader from '@/components/AdminHeader';
import ProductForm from '@/components/ProductForm';
import { currentAdmin } from '@/lib/auth';
import { getCategoryChoices } from '@/lib/products';

export default async function NewProductPage() {
  const admin = await currentAdmin(); if (!admin) redirect('/login');
  return <><AdminHeader username={admin.username} active="products" /><main className="mx-auto max-w-4xl px-5 py-8 md:px-8"><Link href="/products" className="text-sm font-semibold underline">← Products</Link><h1 className="mb-6 mt-3 text-3xl font-bold">Add product</h1><section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm md:p-7"><ProductForm categories={await getCategoryChoices()} /></section></main></>;
}

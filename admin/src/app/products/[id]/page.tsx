import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import AdminHeader from '@/components/AdminHeader';
import ProductForm from '@/components/ProductForm';
import { currentAdmin } from '@/lib/auth';
import { getCategoryChoices, getProduct } from '@/lib/products';
import { validProductId } from '@/lib/request-security';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] ?? '' : value ?? '';

function safeReturnTo(value: string) {
  if (!value || !value.startsWith('/') || value.startsWith('//') || /[\\\u0000-\u001f]/.test(value)) return null;
  try {
    const url = new URL(value, 'http://admin.local');
    if (url.origin !== 'http://admin.local' || !(/^\/categories\/[a-z0-9-]+\/[a-z0-9-]+$/.test(url.pathname) || url.pathname === '/inventory' || url.pathname === '/products')) return null;
    return `${url.pathname}${url.search}`;
  } catch { return null; }
}

export default async function EditProductPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SearchParams }) {
  const admin = await currentAdmin(); if (!admin) redirect('/login');
  const id = validProductId((await params).id); if (!id) notFound();
  const product = await getProduct(id); if (!product) notFound();
  const [categories, query] = await Promise.all([getCategoryChoices(), searchParams]);
  const linkedSubcategory = categories.find(category => !category.isMain && category.parentId === product.categoryId && product.extraCategoryIds.includes(category.id));
  const parent = linkedSubcategory && categories.find(category => category.id === linkedSubcategory.parentId);
  const fallback = linkedSubcategory && parent ? `/categories/${parent.slug}/${linkedSubcategory.slug}` : '/products';
  const returnTo = safeReturnTo(first(query.returnTo)) ?? fallback;
  const returnUrl = new URL(returnTo, 'http://admin.local');
  const returnedSlug = returnUrl.pathname.match(/^\/categories\/[a-z0-9-]+\/([a-z0-9-]+)$/)?.[1];
  const returnLabel = (returnedSlug && categories.find(category => !category.isMain && category.slug === returnedSlug)?.name) || linkedSubcategory?.name || 'Products';

  return <><AdminHeader username={admin.username} active="products" /><main className="mx-auto max-w-4xl px-5 py-8 md:px-8"><nav aria-label="Breadcrumb" className="mb-3 text-sm text-stone-500"><Link href="/" className="hover:underline">Home</Link><span aria-hidden="true"> / </span><Link href={returnTo} className="text-stone-800 hover:underline">{returnLabel}</Link><span aria-hidden="true"> / </span><span>Edit product</span></nav><Link href={returnTo} className="text-sm font-semibold underline">← {returnLabel}</Link><h1 className="mb-6 mt-3 text-3xl font-bold">Edit product</h1><section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm md:p-7"><ProductForm categories={categories} product={product} returnTo={returnTo} /></section></main></>;
}

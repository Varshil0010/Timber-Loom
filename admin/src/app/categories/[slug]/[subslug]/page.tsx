import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import AdminHeader from '@/components/AdminHeader';
import AddProductDialog from '@/components/AddProductDialog';
import CategoryProductTable from '@/components/CategoryProductTable';
import { currentAdmin } from '@/lib/auth';
import { getAdminCategoryBySlug, getAdminSubcategoryBySlug } from '@/lib/dashboard';
import { getCategoryChoices, getProductListPage } from '@/lib/products';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] ?? '' : value ?? '';

export default async function SubcategoryProductsPage({ params, searchParams }: { params: Promise<{ slug: string; subslug: string }>; searchParams: SearchParams }) {
  const admin = await currentAdmin();
  if (!admin) redirect('/login');
  const { slug, subslug } = await params;
  const category = await getAdminCategoryBySlug(slug);
  if (!category) notFound();
  const subcategory = await getAdminSubcategoryBySlug(category.id, subslug);
  if (!subcategory) notFound();
  const query = await searchParams;
  const search = first(query.search).trim().slice(0, 120);
  const requestedPage = Number(first(query.page) || 1);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const [result, choices] = await Promise.all([
    getProductListPage({ search, subcategoryId: subcategory.id }, page),
    getCategoryChoices(),
  ]);
  const baseHref = `/categories/${category.slug}/${subcategory.slug}`;

  return <>
    <AdminHeader username={admin.username} active="categories" />
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 md:px-8">
      <nav aria-label="Breadcrumb" className="text-sm text-stone-500"><Link href="/" className="hover:underline">Home</Link><span aria-hidden="true"> / </span><Link href="/categories" className="hover:underline">Categories</Link><span aria-hidden="true"> / </span><Link href={`/categories/${category.slug}`} className="hover:underline">{category.name}</Link><span aria-hidden="true"> / </span><span className="text-stone-800">{subcategory.name}</span></nav>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm text-stone-500">{category.name}</p><h1 className="mt-1 text-3xl font-bold">{subcategory.name}</h1><p className="mt-1 text-sm text-stone-500">{result.totalCount} products</p></div><AddProductDialog categories={choices} presetMainCategoryId={category.id} presetSubcategoryId={subcategory.id} /></div>
      <CategoryProductTable result={result} baseHref={baseHref} search={search} />
    </main>
  </>;
}

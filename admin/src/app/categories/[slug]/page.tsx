import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import AdminHeader from '@/components/AdminHeader';
import CategoryIcon from '@/components/CategoryIcon';
import CategoryProductTable from '@/components/CategoryProductTable';
import { currentAdmin } from '@/lib/auth';
import { getAdminCategoryBySlug, getAdminSubcategories } from '@/lib/dashboard';
import { getProductListPage } from '@/lib/products';

type Params = Promise<{ slug: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] ?? '' : value ?? '';

export default async function CategoryPage({ params, searchParams }: { params: Params; searchParams: SearchParams }) {
  const admin = await currentAdmin();
  if (!admin) redirect('/login');
  const { slug } = await params;
  const category = await getAdminCategoryBySlug(slug);
  if (!category) notFound();
  const query = await searchParams;
  const search = first(query.search).trim().slice(0, 120);
  const requestedPage = Number(first(query.page) || 1);
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const subcategories = await getAdminSubcategories(category.id);
  const visibleSubcategories = subcategories.filter(item => !search || item.name.toLocaleLowerCase().includes(search.toLocaleLowerCase()));
  const products = subcategories.length ? null : await getProductListPage({ categoryId: category.id, search }, page);

  return <>
    <AdminHeader username={admin.username} active="categories" />
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 md:px-8">
      <nav aria-label="Breadcrumb" className="text-sm text-stone-500"><Link href="/" className="hover:underline">Home</Link><span aria-hidden="true"> / </span><Link href="/categories" className="hover:underline">Categories</Link><span aria-hidden="true"> / </span><span className="text-stone-800">{category.name}</span></nav>
      <div className="mt-3 flex items-center gap-4"><span className="flex h-14 w-14 items-center justify-center rounded-xl bg-white"><CategoryIcon slug={category.slug} name={category.name} /></span><div><p className="text-sm text-stone-500">{category.productCount} products</p><h1 className="text-3xl font-bold">{category.name}</h1></div></div>

      {subcategories.length > 0 ? <>
        <section className="mt-7">
          <h2 className="text-xl font-bold">Subcategories</h2>
          <form action={`/categories/${category.slug}`} method="get" className="mt-3 flex max-w-xl gap-2"><label className="sr-only" htmlFor="subcategory-search">Search subcategories</label><input id="subcategory-search" name="search" defaultValue={search} placeholder="Search subcategories" className="min-h-10 min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 text-sm" /><button className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white">Search</button></form>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{visibleSubcategories.map(item => <li key={item.id}><Link href={`/categories/${category.slug}/${item.slug}`} className="flex min-h-[126px] items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4 transition-shadow hover:shadow-sm"><span className="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-xl bg-stone-100"><CategoryIcon slug={item.slug} name={item.name} /></span><span><span className="block text-sm font-bold">{item.name}</span><span className="mt-1 block text-xs text-stone-500">{item.productCount} products</span></span></Link></li>)}</ul>
          {visibleSubcategories.length === 0 && <p className="mt-5 rounded-xl border border-stone-200 bg-white p-5 text-sm text-stone-500">No subcategories match “{search}”.</p>}
        </section>
      </> : <section className="mt-7"><h2 className="text-xl font-bold">Products</h2>{products && <CategoryProductTable result={products} baseHref={`/categories/${category.slug}`} search={search} />}</section>}
    </main>
  </>;
}

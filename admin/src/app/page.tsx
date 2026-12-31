import Link from 'next/link';
import { redirect } from 'next/navigation';
import AdminHeader from '@/components/AdminHeader';
import CategoryCardGrid from '@/components/CategoryCardGrid';
import ProductVisibilityButton from '@/components/ProductVisibilityButton';
import { currentAdmin } from '@/lib/auth';
import { getAdminDashboardData, hiddenAdminCategorySlugs } from '@/lib/dashboard';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function formatPrice(price: number) {
  return `₹${price.toLocaleString('en-IN')}`;
}

export default async function AdminHome({ searchParams }: { searchParams: SearchParams }) {
  const admin = await currentAdmin();
  if (!admin) redirect('/login');
  const params = await searchParams;
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    for (const item of Array.isArray(value) ? value : value ? [value] : []) query.append(key, item);
  }
  if (query.size) redirect(`/products?${query.toString()}`);

  const { stats, categories, recentProducts } = await getAdminDashboardData();
  const adminCategories = categories.filter(category => !hiddenAdminCategorySlugs.has(category.slug));
  const storefrontUrl = process.env.NEXT_PUBLIC_STOREFRONT_URL ?? 'https://timberandloom.in';
  const statCards = [
    { label: 'Total Products', value: String(stats.totalProducts), detail: `${stats.activeProducts} active · ${stats.hiddenProducts} hidden` },
    { label: 'Active Products', value: String(stats.activeProducts), detail: `${stats.hiddenProducts} hidden in catalog` },
    { label: 'Low Stock Alerts', value: String(stats.lowStockProducts), detail: 'Under 5 units remaining' },
    { label: 'Latest Product Added', value: stats.latestProductAt ? stats.latestProductAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—', detail: 'Based on catalog created date' },
  ];

  return <>
    <AdminHeader username={admin.username} active="home" />
    <main className="mx-auto w-full max-w-[1440px] px-5 py-7 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs text-stone-500">Storefront &amp; catalog</p><h1 className="mt-1 text-3xl font-bold">Admin Home</h1></div>
        <a href={storefrontUrl} target="_blank" rel="noreferrer" className="rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-stone-50">↗ Preview storefront</a>
      </div>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card, cardIndex) => <li key={card.label} className="min-h-[112px] rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"><p className="text-xs text-stone-500">{card.label}</p><p className="mt-2 text-2xl font-bold">{card.value}</p><p className="mt-1 text-xs text-stone-500">{card.detail}</p>{cardIndex === 3 && stats.latestProductAt && <time className="sr-only" dateTime={stats.latestProductAt.toISOString()}>{stats.latestProductAt.toISOString()}</time>}</li>)}
      </ul>

      <div className="mt-7"><CategoryCardGrid categories={adminCategories} title="Categories" /></div>

      <section className="mt-8" aria-labelledby="recent-products-heading">
        <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 id="recent-products-heading" className="text-xl font-bold">Recent Catalog Products</h2><p className="mt-1 text-xs text-stone-500">Showing {recentProducts.length} of {stats.totalProducts} products, newest first</p></div></div>
        <div className="mt-3 overflow-x-auto rounded-2xl border border-stone-200 bg-white">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-stone-100 text-[11px] uppercase tracking-wide text-stone-600"><tr><th className="p-3">Product</th><th className="p-3">Category</th><th className="p-3">SKU</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
            <tbody>{recentProducts.length ? recentProducts.map(product => <tr key={product.id} className="border-t border-stone-100"><td className="p-3 font-semibold">{product.title}</td><td className="p-3">{product.categoryName}</td><td className="p-3">{product.sku}</td><td className="p-3">{formatPrice(product.price)}</td><td className="p-3">{product.stock}</td><td className="p-3"><span className={product.isActive ? 'font-medium text-emerald-700' : 'text-stone-500'}>● {product.isActive ? 'Active' : 'Hidden'}</span></td><td className="p-3"><div className="flex items-center gap-3"><Link href={`/products/${product.id}`} className="font-semibold underline">Edit</Link><ProductVisibilityButton id={product.id} active={product.isActive} /></div></td></tr>) : <tr><td colSpan={7} className="p-8 text-center text-stone-500">No products yet.</td></tr>}</tbody>
          </table>
        </div>
      </section>
    </main>
  </>;
}

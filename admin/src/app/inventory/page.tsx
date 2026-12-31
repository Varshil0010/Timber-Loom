import Link from 'next/link';
import { redirect } from 'next/navigation';
import AdminHeader from '@/components/AdminHeader';
import InventoryAdjustmentTable from '@/components/InventoryAdjustmentTable';
import { currentAdmin } from '@/lib/auth';
import { getCategoryChoices } from '@/lib/products';
import { getInventoryPage, type InventoryBucket } from '@/lib/dashboard';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] ?? '' : value ?? '';
const tabs: Array<{ key: InventoryBucket; label: string }> = [
  { key: 'all', label: 'All' }, { key: 'low', label: 'Low' }, { key: 'out', label: 'Out' }, { key: 'in', label: 'In stock' },
];

export default async function InventoryPage({ searchParams }: { searchParams: SearchParams }) {
  const admin = await currentAdmin();
  if (!admin) redirect('/login');
  const params = await searchParams;
  const search = first(params.search).trim().slice(0, 120);
  const categoryValue = first(params.categoryId);
  const categoryId = /^\d+$/.test(categoryValue) && Number(categoryValue) > 0 ? Number(categoryValue) : undefined;
  const bucketValue = first(params.tab);
  const bucket: InventoryBucket = bucketValue === 'low' || bucketValue === 'out' || bucketValue === 'in' ? bucketValue : 'all';
  const rawPage = Number(first(params.page) || '1');
  const requestedPage = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const [result, categories] = await Promise.all([
    getInventoryPage({ search, categoryId, bucket }, requestedPage),
    getCategoryChoices(),
  ]);
  const queryFor = (tab: InventoryBucket, page: number) => {
    const query = new URLSearchParams();
    if (search) query.set('search', search);
    if (categoryId) query.set('categoryId', String(categoryId));
    if (tab !== 'all') query.set('tab', tab);
    if (page > 1) query.set('page', String(page));
    const value = query.toString();
    return value ? `/inventory?${value}` : '/inventory';
  };
  const stats = [
    { label: 'Total SKUs', value: result.stats.totalSkus },
    { label: 'In stock', value: result.stats.inStock },
    { label: 'Low stock (1–4)', value: result.stats.lowStock },
    { label: 'Out of stock', value: result.stats.outOfStock },
  ];

  return <>
    <AdminHeader username={admin.username} active="inventory" />
    <main className="mx-auto w-full max-w-[1440px] px-5 py-7 md:px-8">
      <div><p className="text-sm text-stone-500">Catalog operations</p><h1 className="mt-1 text-3xl font-bold">Inventory</h1></div>
      <ul className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">{stats.map((stat, index) => <li key={stat.label} className="rounded-2xl border border-stone-200 bg-white p-4"><p className="text-xs text-stone-500">{stat.label}</p><p className={`mt-2 text-2xl font-bold ${index === 2 ? 'text-amber-800' : index === 3 ? 'text-rose-700' : 'text-stone-900'}`}>{stat.value}</p></li>)}</ul>
      <form action="/inventory" method="get" className="mt-5 grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(220px,1fr)_auto]">
        <label className="grid gap-1 text-sm font-semibold">Search by name or SKU<input name="search" defaultValue={search} placeholder="Search inventory" className="min-h-10 rounded-lg border border-stone-300 px-3 font-normal" /></label>
        <label className="grid gap-1 text-sm font-semibold">Category<select name="categoryId" defaultValue={categoryId ? String(categoryId) : ''} className="min-h-10 rounded-lg border border-stone-300 bg-white px-3 font-normal"><option value="">All categories</option>{categories.map(category => <option key={category.id} value={category.id}>{category.isMain ? category.name : `${category.parentName} / ${category.name}`}</option>)}</select></label>
        {bucket !== 'all' && <input type="hidden" name="tab" value={bucket} />}
        <button className="self-end rounded-full bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white">Search</button>
      </form>
      <nav aria-label="Stock filters" className="mt-4 flex flex-wrap gap-2">{tabs.map(tab => <Link key={tab.key} href={queryFor(tab.key, 1)} aria-current={bucket === tab.key ? 'page' : undefined} className={`rounded-full border px-4 py-2 text-sm font-semibold ${bucket === tab.key ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'}`}>{tab.label} <span className={bucket === tab.key ? 'text-white/70' : 'text-stone-400'}>({result.tabCounts[tab.key]})</span></Link>)}</nav>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-stone-600"><p>Showing {result.items.length} of {result.totalCount} products</p><p>Page {result.page} of {result.pageCount}</p></div>
      <InventoryAdjustmentTable key={`${bucket}:${categoryId ?? 0}:${search}:${result.page}`} items={result.items} returnTo={queryFor(bucket, result.page)} />
      <nav aria-label="Inventory pages" className="mt-5 flex items-center justify-end gap-2 text-sm"><span className="mr-auto text-stone-500">Page {result.page} of {result.pageCount}</span>{result.page > 1 ? <Link href={queryFor(bucket, result.page - 1)} className="rounded-lg border border-stone-300 px-4 py-2 font-semibold">Previous</Link> : <span className="rounded-lg border border-stone-200 px-4 py-2 text-stone-400">Previous</span>}{result.page < result.pageCount ? <Link href={queryFor(bucket, result.page + 1)} className="rounded-lg border border-stone-300 px-4 py-2 font-semibold">Next</Link> : <span className="rounded-lg border border-stone-200 px-4 py-2 text-stone-400">Next</span>}</nav>
    </main>
  </>;
}

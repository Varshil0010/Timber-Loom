import Link from 'next/link';
import { redirect } from 'next/navigation';
import AdminHeader from '@/components/AdminHeader';
import AddProductDialog from '@/components/AddProductDialog';
import ProductVisibilityButton from '@/components/ProductVisibilityButton';
import { currentAdmin } from '@/lib/auth';
import { getCategoryChoices, getProductListPage, getProductTypes, type ProductListFilters } from '@/lib/products';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string {
  return Array.isArray(value) ? value[0] ?? '' : value ?? '';
}

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const admin = await currentAdmin();
  if (!admin) redirect('/login');

  const params = await searchParams;
  const search = first(params.search).trim().slice(0, 120);
  const categoryValue = first(params.categoryId);
  const categoryId = /^\d+$/.test(categoryValue) && Number(categoryValue) > 0 ? Number(categoryValue) : undefined;
  const productType = first(params.productType).slice(0, 80);
  const statusValue = first(params.status);
  const status: ProductListFilters['status'] = statusValue === 'active' || statusValue === 'hidden' ? statusValue : undefined;
  const stockValue = first(params.stock);
  const stock: ProductListFilters['stock'] = stockValue === 'in-stock' || stockValue === 'out-of-stock' ? stockValue : undefined;
  const pageValue = first(params.page);
  const requestedPage = /^\d+$/.test(pageValue) ? Number(pageValue) : 1;
  const filters: ProductListFilters = { search, categoryId, productType, status, stock };

  const [categories, productTypes, result] = await Promise.all([
    getCategoryChoices(),
    getProductTypes(),
    getProductListPage(filters, requestedPage),
  ]);
  const totalPages = Math.max(1, Math.ceil(result.totalCount / result.pageSize));
  const start = result.totalCount === 0 ? 0 : (result.page - 1) * result.pageSize + 1;
  const end = Math.min(result.page * result.pageSize, result.totalCount);
  const hasFilters = Boolean(search || categoryId || productType || status || stock);
  const pageHref = (page: number) => {
    const query = new URLSearchParams();
    if (search) query.set('search', search);
    if (categoryId) query.set('categoryId', String(categoryId));
    if (productType) query.set('productType', productType);
    if (status) query.set('status', status);
    if (stock) query.set('stock', stock);
    query.set('page', String(page));
    return `/products?${query.toString()}`;
  };

  return <>
    <AdminHeader username={admin.username} active="products" />
    <main className="mx-auto max-w-7xl px-5 py-8 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-sm text-stone-500">Catalog management</p><h1 className="mt-1 text-3xl font-bold">Products</h1></div>
        <AddProductDialog categories={categories} />
      </div>

      <form action="/products" method="get" className="mt-7 grid gap-4 rounded-xl border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-6">
        <label className="text-sm font-medium text-stone-700 lg:col-span-2">Search name or SKU
          <input name="search" defaultValue={search} placeholder="Name or SKU" className="mt-1 block w-full rounded-lg border border-stone-300 px-3 py-2 font-normal" />
        </label>
        <label className="text-sm font-medium text-stone-700">Category
          <select name="categoryId" defaultValue={categoryId ? String(categoryId) : ''} className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-normal">
            <option value="">All categories</option>
            {categories.map(category => <option key={category.id} value={category.id}>{category.isMain ? category.name : `${category.parentName} / ${category.name}`}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium text-stone-700">Product type
          <select name="productType" defaultValue={productType} className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-normal">
            <option value="">All types</option>{productTypes.map(type => <option key={type} value={type}>{type}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium text-stone-700">Status
          <select name="status" defaultValue={status ?? ''} className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-normal">
            <option value="">Active and hidden</option><option value="active">Active</option><option value="hidden">Hidden</option>
          </select>
        </label>
        <label className="text-sm font-medium text-stone-700">Stock
          <select name="stock" defaultValue={stock ?? ''} className="mt-1 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-normal">
            <option value="">Any stock</option><option value="in-stock">In stock</option><option value="out-of-stock">Out of stock</option>
          </select>
        </label>
        <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-6">
          <button type="submit" className="rounded-lg bg-stone-800 px-4 py-2 text-sm font-semibold text-white">Apply filters</button>
          <Link href="/products" className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold hover:bg-stone-50">Clear filters</Link>
          {hasFilters && <span className="pb-2 text-sm text-stone-500">Filters apply to all products.</span>}
        </div>
      </form>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-stone-600">
        <p>Showing {start}–{end} of {result.totalCount} products</p>
        <p>Page {result.page} of {totalPages}</p>
      </div>

      <div className="mt-3 overflow-x-auto rounded-xl border border-stone-200 bg-white">
        <table className="w-full min-w-[980px] text-left text-sm">
          <thead className="bg-stone-100 text-xs uppercase tracking-wide text-stone-600"><tr>
            <th className="p-4">Product</th><th className="p-4">Product Type</th><th className="p-4">SKU</th><th className="p-4">Price</th><th className="p-4">Stock</th><th className="p-4">Status</th><th className="p-4">Actions</th>
          </tr></thead>
          <tbody>{result.products.length ? result.products.map(product => <tr key={product.id} className="border-t border-stone-100">
            <td className="p-4 font-semibold">{product.title}</td><td className="p-4">{product.productType}</td><td className="p-4">{product.sku}</td>
            <td className="p-4">₹{product.price.toLocaleString('en-IN')}</td><td className="p-4">{product.stock}</td>
            <td className="p-4"><span className={product.isActive ? 'text-emerald-700' : 'text-stone-500'}>{product.isActive ? 'Active' : 'Hidden'}</span></td>
            <td className="p-4"><div className="flex items-center gap-3"><Link href={`/products/${product.id}?${new URLSearchParams({ returnTo: pageHref(result.page) })}`} className="font-semibold underline">Edit</Link><ProductVisibilityButton id={product.id} active={product.isActive} /></div></td>
          </tr>) : <tr><td colSpan={7} className="p-8 text-center text-stone-500">No products match these filters.</td></tr>}</tbody>
        </table>
      </div>

      <nav aria-label="Product pages" className="mt-5 flex items-center justify-end gap-2">
        {result.page > 1 ? <Link href={pageHref(result.page - 1)} className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold">Previous</Link> : <span className="rounded-lg border border-stone-200 px-4 py-2 text-sm text-stone-400">Previous</span>}
        {result.page < totalPages ? <Link href={pageHref(result.page + 1)} className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold">Next</Link> : <span className="rounded-lg border border-stone-200 px-4 py-2 text-sm text-stone-400">Next</span>}
      </nav>
    </main>
  </>;
}

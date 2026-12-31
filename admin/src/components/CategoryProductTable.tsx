import Link from 'next/link';
import ProductVisibilityButton from '@/components/ProductVisibilityButton';
import type { ProductListPage } from '@/lib/products';

export default function CategoryProductTable({ result, baseHref, search }: { result: ProductListPage; baseHref: string; search: string }) {
  const pages = Math.max(1, Math.ceil(result.totalCount / result.pageSize));
  const pageHref = (page: number) => `${baseHref}?${new URLSearchParams({ ...(search ? { search } : {}), page: String(page) }).toString()}`;
  return <>
    <form action={baseHref} method="get" className="mt-4 flex flex-wrap gap-2">
      <label className="sr-only" htmlFor="category-product-search">Search products</label>
      <input id="category-product-search" name="search" defaultValue={search} placeholder="Search products by name or SKU" className="min-h-10 min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 text-sm" />
      <button className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white">Search</button>
    </form>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-stone-600"><p>Showing {result.products.length} of {result.totalCount} products</p><p>Page {result.page} of {pages}</p></div>
    <div className="mt-2 overflow-x-auto rounded-xl border border-stone-200 bg-white">
      <table className="w-full min-w-[780px] text-left text-sm">
        <thead className="bg-stone-100 text-xs uppercase tracking-wide text-stone-600"><tr><th className="p-3">Product</th><th className="p-3">SKU</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3">Status</th><th className="p-3">Actions</th></tr></thead>
        <tbody>{result.products.length ? result.products.map(product => <tr key={product.id} className="border-t border-stone-100"><td className="p-3 font-semibold">{product.title}</td><td className="p-3">{product.sku}</td><td className="p-3">₹{product.price.toLocaleString('en-IN')}</td><td className="p-3">{product.stock}</td><td className="p-3"><span className={product.isActive ? 'text-emerald-700' : 'text-stone-500'}>{product.isActive ? 'Active' : 'Hidden'}</span></td><td className="p-3"><div className="flex items-center gap-3"><Link href={`/products/${product.id}?${new URLSearchParams({ returnTo: pageHref(result.page) })}`} className="font-semibold underline">Edit</Link><ProductVisibilityButton id={product.id} active={product.isActive} /></div></td></tr>) : <tr><td colSpan={6} className="p-8 text-center text-stone-500">No products found.</td></tr>}</tbody>
      </table>
    </div>
    {pages > 1 && <nav aria-label="Category product pages" className="mt-4 flex items-center justify-end gap-2">{result.page > 1 ? <Link href={pageHref(result.page - 1)} className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold">Previous</Link> : <span className="rounded-lg border border-stone-200 px-4 py-2 text-sm text-stone-400">Previous</span>}{result.page < pages ? <Link href={pageHref(result.page + 1)} className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-semibold">Next</Link> : <span className="rounded-lg border border-stone-200 px-4 py-2 text-sm text-stone-400">Next</span>}</nav>}
  </>;
}

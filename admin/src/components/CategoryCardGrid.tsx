import Link from 'next/link';
import CategoryIcon from '@/components/CategoryIcon';
import type { AdminHomeCategory } from '@/lib/dashboard';

export default function CategoryCardGrid({ categories, title = 'Categories' }: { categories: AdminHomeCategory[]; title?: string }) {
  return <section id="admin-categories" className="scroll-mt-6">
    <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-bold">{title}</h2><p className="mt-1 text-sm text-stone-500">Browse the store categories and their catalog counts.</p></div><Link href="/categories" className="text-sm font-semibold text-[#9b5530] hover:underline">View categories →</Link></div>
    <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {categories.map(category => <li key={category.id}>
        <Link href={`/categories/${category.slug}`} className="flex min-h-[126px] items-center gap-4 rounded-2xl border border-stone-200 bg-white p-4 transition-shadow hover:shadow-sm">
          <span className="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-xl bg-stone-100"><CategoryIcon slug={category.slug} name={category.name} /></span>
          <span className="min-w-0"><span className="block truncate text-sm font-bold text-stone-900">{category.name}</span><span className="mt-1 block text-xs text-stone-500">{category.productCount} products · {category.subcategoryCount} subcategories</span></span>
        </Link>
      </li>)}
    </ul>
  </section>;
}

'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { AdminHomeCategory } from '@/lib/dashboard';

type Filter = 'all' | 'visible' | 'hidden';

export default function HomeCategoryManager({ initialCategories }: { initialCategories: AdminHomeCategory[] }) {
  const [categories, setCategories] = useState(initialCategories);
  const [filter, setFilter] = useState<Filter>('all');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const visibleCount = categories.filter(category => category.showOnHome).length;
  const filtered = categories.filter(category => filter === 'all' || category.showOnHome === (filter === 'visible'));

  async function toggle(category: AdminHomeCategory) {
    setBusyId(category.id); setError('');
    try {
      const response = await fetch(`/api/categories/${category.id}/home`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ showOnHome: !category.showOnHome }),
      });
      if (!response.ok) {
        const result = await response.json() as { error?: string };
        setError(result.error ?? 'Could not update this category.');
        return;
      }
      setCategories(current => current.map(item => item.id === category.id ? { ...item, showOnHome: !item.showOnHome } : item));
    } catch { setError('Could not reach the admin server.'); }
    finally { setBusyId(null); }
  }

  async function uploadImage(categoryId: number, file: File | undefined) {
    if (!file) return;
    setBusyId(categoryId); setError('');
    const form = new FormData();
    form.set('file', file); form.set('categoryId', String(categoryId));
    try {
      const response = await fetch('/api/upload', { method: 'POST', body: form });
      const result = await response.json() as { imageRef?: string; error?: string };
      if (!response.ok || !result.imageRef) {
        setError(result.error ?? 'Could not upload this category image.');
        return;
      }
      setCategories(current => current.map(item => item.id === categoryId ? { ...item, homeImageRef: result.imageRef! } : item));
    } catch { setError('Could not reach the admin server.'); }
    finally { setBusyId(null); }
  }

  const filters: Array<{ value: Filter; label: string; count: number }> = [
    { value: 'all', label: 'All', count: categories.length },
    { value: 'visible', label: 'Visible', count: visibleCount },
    { value: 'hidden', label: 'Hidden', count: categories.length - visibleCount },
  ];

  return <section id="homepage-categories" className="scroll-mt-6">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><div className="flex flex-wrap items-center gap-2"><h2 className="text-xl font-bold">Homepage Categories</h2><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">{visibleCount} visible on home</span></div><p className="mt-1 text-sm text-stone-500">Choose which categories appear on the storefront home page and set their display images.</p></div>
      <div role="group" aria-label="Filter categories" className="flex rounded-full border border-stone-200 bg-white p-1">
        {filters.map(item => <button key={item.value} type="button" aria-pressed={filter === item.value} onClick={() => setFilter(item.value)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${filter === item.value ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-50'}`}>{item.label} ({item.count})</button>)}
      </div>
    </div>
    {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {filtered.map(category => <li key={category.id} className={`rounded-2xl border border-stone-200 p-3.5 ${category.showOnHome ? 'bg-white' : 'bg-stone-50'}`}>
        <div className="flex items-start gap-3">
          {category.homeImageRef ? <Image src={category.homeImageRef} alt="" width={62} height={62} className="h-[62px] w-[62px] shrink-0 rounded-xl object-cover" /> : <span aria-hidden="true" className="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-xl bg-stone-200 text-xs text-stone-500">img</span>}
          <div className="min-w-0 flex-1 pt-2"><h3 className="truncate text-sm font-bold">{category.name}</h3><p className="mt-1 text-xs text-stone-500">{category.productCount} products · {category.subcategoryCount} subcategories</p></div>
          <button type="button" role="switch" aria-checked={category.showOnHome} aria-label={`${category.showOnHome ? 'Hide' : 'Show'} ${category.name} on storefront home`} disabled={busyId === category.id} onClick={() => void toggle(category)} className={`relative mt-1 h-6 w-11 shrink-0 rounded-full transition-colors ${category.showOnHome ? 'bg-[#9b5530]' : 'bg-stone-300'} disabled:opacity-60`}><span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${category.showOnHome ? 'translate-x-[22px]' : 'translate-x-0.5'}`} /></button>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-stone-200 pt-2.5">
          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${category.showOnHome ? 'bg-emerald-50 text-emerald-800' : 'bg-stone-100 text-stone-600'}`}>{category.showOnHome ? 'Visible on home' : 'Hidden from home'}</span>
          <label className="cursor-pointer text-xs font-semibold text-[#9b5530] hover:underline">Edit icon<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" disabled={busyId === category.id} onChange={event => { void uploadImage(category.id, event.currentTarget.files?.[0]); event.currentTarget.value = ''; }} /></label>
        </div>
      </li>)}
    </ul>
  </section>;
}

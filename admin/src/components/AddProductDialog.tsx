'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import ProductForm from '@/components/ProductForm';
import type { CategoryChoice } from '@/lib/products';
import { hiddenAdminCategorySlugs } from '@/lib/admin-category-visibility';

interface Props { categories: CategoryChoice[]; presetMainCategoryId?: number; presetSubcategoryId?: number | null }

export default function AddProductDialog({ categories, presetMainCategoryId, presetSubcategoryId }: Props) {
  const router = useRouter();
  const closeButton = useRef<HTMLButtonElement>(null);
  const fixedSelection = presetMainCategoryId !== undefined;
  const [open, setOpen] = useState(false);
  const [mainId, setMainId] = useState<number | null>(presetMainCategoryId ?? null);
  const [subId, setSubId] = useState<number | null>(presetSubcategoryId ?? null);
  const [dirty, setDirty] = useState(false);
  const [ready, setReady] = useState(fixedSelection);
  const mainCategories = categories.filter(category => category.isMain && !hiddenAdminCategorySlugs.has(category.slug));
  const subcategories = categories.filter(category => !category.isMain && category.parentId === mainId);

  function show() {
    setDirty(false);
    setMainId(presetMainCategoryId ?? null);
    setSubId(presetSubcategoryId ?? null);
    setReady(fixedSelection);
    setOpen(true);
  }

  const close = useCallback(() => {
    if (dirty && !window.confirm('Discard the product details you entered?')) return;
    setOpen(false);
    setDirty(false);
  }, [dirty]);

  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [close, open]);

  const continueToForm = () => {
    if (!mainId || (subcategories.length > 0 && !subId)) return;
    setDirty(false);
    setReady(true);
  };
  const hasSelection = ready;

  return <>
    <button type="button" onClick={show} className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-700">＋ Add product</button>
    {open && <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-3 sm:p-5" onMouseDown={event => { if (event.target === event.currentTarget) close(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="add-product-dialog-title" className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-stone-50 shadow-2xl">
        <header className="flex shrink-0 items-center justify-between border-b border-stone-200 bg-white px-5 py-4 sm:px-7">
          <div><p className="text-xs text-stone-500">Catalog management</p><h2 id="add-product-dialog-title" className="text-xl font-bold">Add product</h2></div>
          <button ref={closeButton} type="button" aria-label="Close add product dialog" onClick={close} className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 text-lg hover:bg-stone-100">×</button>
        </header>
        <div className="overflow-y-auto p-5 sm:p-7">
          {!hasSelection ? <div className="mx-auto grid max-w-2xl gap-4 sm:grid-cols-2">
            <label className="grid gap-1 text-sm font-semibold">Category<select value={mainId ?? ''} onChange={event => { setMainId(event.target.value ? Number(event.target.value) : null); setSubId(null); }} className="min-h-11 rounded-lg border border-stone-300 bg-white px-3 font-normal"><option value="">Choose a category</option>{mainCategories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            <label className="grid gap-1 text-sm font-semibold">Subcategory<select value={subId ?? ''} onChange={event => setSubId(event.target.value ? Number(event.target.value) : null)} disabled={!mainId} className="min-h-11 rounded-lg border border-stone-300 bg-white px-3 font-normal disabled:bg-stone-100"><option value="">{subcategories.length ? 'Choose a subcategory' : 'No subcategory'}</option>{subcategories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
            <p className="text-xs text-stone-500 sm:col-span-2">Choose the product’s main category and subcategory before entering product details.</p>
            <button type="button" disabled={!mainId || (subcategories.length > 0 && !subId)} onClick={continueToForm} className="h-11 rounded-full bg-stone-900 px-6 text-sm font-semibold text-white disabled:opacity-50 sm:col-span-2 sm:justify-self-end">Continue</button>
          </div> : <ProductForm
            categories={categories}
            presetMainCategoryId={mainId ?? presetMainCategoryId}
            presetSubcategoryId={subId}
            onDirtyChange={setDirty}
            onCancel={close}
            onSaved={() => { setOpen(false); setDirty(false); router.refresh(); }}
          />}
        </div>
      </section>
    </div>}
  </>;
}

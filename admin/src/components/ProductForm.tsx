'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { AdminProduct, CategoryChoice } from '@/lib/products';

interface ProductFormProps {
  categories: CategoryChoice[];
  product?: AdminProduct;
  returnTo?: string;
  presetMainCategoryId?: number;
  presetSubcategoryId?: number | null;
  onSaved?: () => void;
  onCancel?: () => void;
  onDirtyChange?: (dirty: boolean) => void;
}

interface ProductImageDraft { key: string; imageRef?: string; file?: File; preview: string }

export default function ProductForm({ categories, product, returnTo = '/products', presetMainCategoryId, presetSubcategoryId, onSaved, onCancel, onDirtyChange }: ProductFormProps) {
  const router = useRouter();
  const mainCategoryId = presetMainCategoryId ?? product?.categoryId ?? categories.find(category => category.isMain)?.id ?? 0;
  const selectedMain = categories.find(category => category.id === mainCategoryId);
  const selectedSubcategory = typeof presetSubcategoryId === 'number' ? categories.find(category => category.id === presetSubcategoryId) : undefined;
  const allSubcategories = categories.filter(category => !category.isMain);
  const extraChoices = presetMainCategoryId !== undefined
    ? allSubcategories.filter(category => category.parentId === presetMainCategoryId && category.id !== presetSubcategoryId)
    : product ? allSubcategories : allSubcategories.filter(category => category.parentId === mainCategoryId);
  const [selectedExtraIds, setSelectedExtraIds] = useState<number[]>(product?.extraCategoryIds ?? []);
  const [extraSearch, setExtraSearch] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [images, setImages] = useState<ProductImageDraft[]>(() => (product?.imageRefs ?? (product?.imageRef ? [product.imageRef] : [])).map(imageRef => ({ key: imageRef, imageRef, preview: imageRef })));
  const [mainImageKey, setMainImageKey] = useState(product?.imageRef ?? '');
  const [imageError, setImageError] = useState('');
  const previewUrls = useRef(new Set<string>());

  useEffect(() => () => { for (const preview of previewUrls.current) URL.revokeObjectURL(preview); }, []);

  function addImages(files: FileList | null) {
    const selected = Array.from(files ?? []);
    if (images.length + selected.length > 8) { setImageError('A product can have up to 8 images.'); return; }
    for (const file of selected) {
      if (file.size < 1 || file.size > 5 * 1024 * 1024) { setImageError(`${file.name} must be between 1 byte and 5 MB.`); return; }
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setImageError(`${file.name} must be JPEG, PNG, or WebP.`); return; }
    }
    const added = selected.map(file => {
      const preview = URL.createObjectURL(file);
      previewUrls.current.add(preview);
      return { key: crypto.randomUUID(), file, preview };
    });
    setImages(current => [...current, ...added]);
    if (!mainImageKey && added[0]) setMainImageKey(added[0].key);
    setImageError('');
    onDirtyChange?.(true);
  }

  function removeImage(key: string) {
    const removed = images.find(image => image.key === key);
    if (removed?.preview.startsWith('blob:')) { URL.revokeObjectURL(removed.preview); previewUrls.current.delete(removed.preview); }
    const remaining = images.filter(image => image.key !== key);
    setImages(remaining);
    if (mainImageKey === key) setMainImageKey(remaining[0]?.key ?? '');
    setImageError('');
    onDirtyChange?.(true);
  }

  function moveImage(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= images.length) return;
    const reordered = [...images];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    setImages(reordered);
    onDirtyChange?.(true);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      if (images.length < 1 || images.length > 8) { setImageError('Add between 1 and 8 product images.'); return; }
      const savedImages = images.map(image => ({ ...image }));
      for (let index = 0; index < savedImages.length; index += 1) {
        const image = savedImages[index];
        if (!image.file) continue;
        const upload = new FormData(); upload.set('file', image.file);
        const response = await fetch('/api/upload', { method: 'POST', body: upload });
        const result = await response.json() as { imageRef?: string; error?: string };
        if (!response.ok || !result.imageRef) { setImages(savedImages); setError(result.error ?? 'Image upload failed.'); return; }
        savedImages[index] = { ...image, imageRef: result.imageRef, file: undefined };
        setImages([...savedImages]);
      }
      setImages(savedImages);
      const imageRef = savedImages.find(image => image.key === mainImageKey)?.imageRef;
      if (!imageRef || savedImages.some(image => !image.imageRef)) { setError('Choose a main image and make sure every image uploaded.'); return; }
      const primarySubcategoryValue = String(form.get('primarySubcategoryId') ?? '').trim();
      const payload = {
        title: String(form.get('title') ?? ''), sku: String(form.get('sku') ?? ''), price: Number(form.get('price')),
        salePrice: String(form.get('salePrice') ?? '').trim() ? Number(form.get('salePrice')) : null,
        categoryId: Number(form.get('categoryId')), primarySubcategoryId: primarySubcategoryValue ? Number(primarySubcategoryValue) : null,
        extraCategoryIds: selectedExtraIds, stock: Number(form.get('stock')), imageRef, imageRefs: savedImages.map(image => image.imageRef!),
        brand: String(form.get('brand') ?? ''), color: String(form.get('color') ?? ''),
        productType: String(form.get('productType') ?? ''), description: String(form.get('description') ?? ''),
        isNew: form.get('isNew') === 'on', isBestSeller: form.get('isBestSeller') === 'on',
      };
      const response = await fetch(product ? `/api/products/${product.id}` : '/api/products', { method: product ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const result = await response.json() as { error?: string };
      if (!response.ok) { setError(result.error ?? 'Could not save product.'); return; }
      onDirtyChange?.(false);
      if (onSaved) onSaved();
      else { router.push(returnTo); router.refresh(); }
    } catch { setError('Could not reach the admin server.'); }
    finally { setBusy(false); }
  }

  const value = (key: keyof AdminProduct) => product ? String(product[key] ?? '') : '';
  const label = 'grid gap-1.5 text-sm font-semibold';
  const field = 'min-h-10 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-normal';
  const card = 'rounded-2xl border border-stone-200 bg-white p-4 sm:p-5';
  const visibleExtras = extraChoices.filter(category => `${category.parentName} ${category.name}`.toLocaleLowerCase().includes(extraSearch.toLocaleLowerCase()));

  return <form id="product-form" onSubmit={submit} onChange={() => onDirtyChange?.(true)} className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)] md:items-start">
    <div className="sticky top-0 z-10 -mx-4 flex items-center justify-end gap-2 border-b border-stone-200 bg-stone-50/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 md:col-span-2">
      {onCancel ? <button type="button" onClick={onCancel} className="h-10 rounded-full border border-stone-300 bg-white px-5 text-sm font-semibold">Cancel</button> : <Link href={returnTo} className="flex h-10 items-center rounded-full border border-stone-300 bg-white px-5 text-sm font-semibold">Cancel</Link>}
      <button type="submit" disabled={busy} className="h-10 rounded-full bg-stone-900 px-5 text-sm font-semibold text-white disabled:opacity-60">{busy ? 'Saving…' : 'Save product'}</button>
    </div>
    <div className="grid min-w-0 gap-4">
      <section className={card}>
        <h3 className="font-bold">Basic information</h3><p className="mt-1 border-b border-stone-200 pb-3 text-xs text-stone-500">Core product identity, SKU, and storefront description.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className={`${label} sm:col-span-2`}>Title *<input name="title" defaultValue={value('title')} placeholder="Product name" required maxLength={220} className={field} /></label>
          <label className={label}>SKU *<input name="sku" defaultValue={value('sku')} placeholder="SKU code" required maxLength={60} className={field} /></label>
          <label className={label}>Brand<input name="brand" defaultValue={value('brand')} placeholder="Brand" required maxLength={80} className={field} /></label>
          <label className={label}>Product type<input name="productType" defaultValue={product?.productType ?? selectedSubcategory?.name ?? ''} placeholder="Product type" required maxLength={80} className={field} /></label>
          <label className={label}>Color<input name="color" defaultValue={value('color')} placeholder="Color" required maxLength={80} className={field} /></label>
          <label className={`${label} sm:col-span-2`}>Description<textarea name="description" defaultValue={value('description')} placeholder="Materials, dimensions, finish, and care information" maxLength={10000} rows={4} className={field} /></label>
        </div>
      </section>
      <section className={card}>
        <h3 className="font-bold">Pricing &amp; inventory</h3><p className="mt-1 border-b border-stone-200 pb-3 text-xs text-stone-500">Set retail pricing, optional sale price, and available stock.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className={label}>Price (INR) *<input name="price" type="number" min="0.01" step="0.01" defaultValue={value('price')} placeholder="0.00" required className={field} /></label>
          <label className={label}>Sale price<input name="salePrice" type="number" min="0" step="0.01" defaultValue={product?.salePrice ?? ''} placeholder="Optional" className={field} /></label>
          <label className={label}>Stock *<input name="stock" type="number" min="0" step="1" defaultValue={value('stock')} placeholder="0" required className={field} /></label>
        </div>
      </section>
      <section className={card}>
        <h3 className="font-bold">Categories</h3><p className="mt-1 border-b border-stone-200 pb-3 text-xs text-stone-500">Assign a primary category and optional additional subcategories.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className={label}>Category<input aria-label="Category" value={selectedMain?.name ?? ''} disabled className={`${field} bg-stone-100 text-stone-700 disabled:opacity-100`} /><input type="hidden" name="categoryId" value={mainCategoryId} /></label>
          <label className={label}>Subcategory<input aria-label="Subcategory" value={selectedSubcategory?.name ?? 'None'} disabled className={`${field} bg-stone-100 text-stone-700 disabled:opacity-100`} /><input type="hidden" name="primarySubcategoryId" value={presetSubcategoryId ?? ''} /></label>
        </div>
        <div className="mt-4">
          <div className="flex items-center justify-between gap-3"><p className="text-sm font-semibold">Extra categories <span className="font-normal text-stone-500">(optional)</span></p><span className="text-xs text-stone-500">{selectedExtraIds.length} selected</span></div>
          {selectedExtraIds.length > 0 && <div className="mt-2 flex flex-wrap gap-2">{selectedExtraIds.map(id => { const category = allSubcategories.find(item => item.id === id); return category ? <span key={id} className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-stone-800">{category.parentName} / {category.name}<button type="button" aria-label={`Remove ${category.name}`} onClick={() => { setSelectedExtraIds(ids => ids.filter(item => item !== id)); onDirtyChange?.(true); }} className="ml-1 text-stone-600">×</button></span> : null; })}</div>}
          <div className="mt-2 rounded-xl border border-stone-200 bg-stone-50 p-2">
            <input value={extraSearch} onChange={event => setExtraSearch(event.target.value)} aria-label="Filter subcategories" placeholder="Filter subcategories…" className="min-h-9 w-full rounded-lg border border-stone-300 bg-white px-3 text-sm" />
            <div className="mt-2 grid max-h-48 gap-1 overflow-y-auto sm:grid-cols-2">{visibleExtras.map(category => <label key={category.id} className="flex min-w-0 items-center gap-2 rounded-lg border border-stone-200 bg-white px-2 py-2 text-xs"><input type="checkbox" checked={selectedExtraIds.includes(category.id)} onChange={event => setSelectedExtraIds(ids => event.target.checked ? [...ids, category.id] : ids.filter(id => id !== category.id))} /><span className="truncate">{product ? `${category.parentName} / ` : ''}{category.name}</span></label>)}</div>
            {visibleExtras.length === 0 && <p className="px-2 py-3 text-xs text-stone-500">No matching subcategories.</p>}
          </div>
        </div>
      </section>
    </div>
    <aside className="grid min-w-0 gap-4">
      <section className={card}>
        <h3 className="font-bold">Product images</h3><p className="mt-1 border-b border-stone-200 pb-3 text-xs text-stone-500">JPEG, PNG, or WebP; up to 5 MB each. Add up to 8, then choose and order the main image.</p>
        {images.length > 0 ? <ol className="mt-3 grid grid-cols-2 gap-2">{images.map((image, index) => <li key={image.key} className={`min-w-0 rounded-xl border p-2 ${mainImageKey === image.key ? 'border-[#9b5530] bg-orange-50' : 'border-stone-200 bg-white'}`}>
          <Image src={image.preview} alt={`Product image ${index + 1}`} width={320} height={240} unoptimized className="aspect-[4/3] w-full rounded-lg bg-stone-100 object-cover" />
          {mainImageKey === image.key && <p className="mt-1 text-[11px] font-bold text-[#9b5530]">Main image</p>}
          {image.imageRef && <p className="mt-1 truncate font-mono text-[10px] text-stone-500" title={image.imageRef}>{image.imageRef}</p>}
          <div className="mt-2 grid grid-cols-2 gap-1">
            <button type="button" disabled={mainImageKey === image.key} onClick={() => { setMainImageKey(image.key); onDirtyChange?.(true); }} className="rounded-md border border-stone-300 px-1.5 py-1 text-[10px] font-semibold disabled:opacity-50">Make main</button>
            <button type="button" onClick={() => removeImage(image.key)} className="rounded-md border border-stone-300 px-1.5 py-1 text-[10px] font-semibold">Remove</button>
            <button type="button" disabled={index === 0} onClick={() => moveImage(index, -1)} aria-label={`Move image ${index + 1} earlier`} className="rounded-md border border-stone-300 px-1.5 py-1 text-[10px] disabled:opacity-50">Move up</button>
            <button type="button" disabled={index === images.length - 1} onClick={() => moveImage(index, 1)} aria-label={`Move image ${index + 1} later`} className="rounded-md border border-stone-300 px-1.5 py-1 text-[10px] disabled:opacity-50">Move down</button>
          </div>
        </li>)}</ol> : <div className="mt-3 flex aspect-[4/3] w-full items-center justify-center rounded-xl bg-stone-200 text-xs text-stone-500">Add at least one product image</div>}
        <label className="mt-3 grid cursor-pointer place-items-center gap-2 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-center text-sm font-semibold">Add images<input type="file" multiple accept="image/jpeg,image/png,image/webp" className="block w-full text-xs font-normal" onChange={event => { addImages(event.currentTarget.files); event.currentTarget.value = ''; }} /></label>
        {imageError && <p role="alert" className="mt-2 text-xs text-red-700">{imageError}</p>}
      </section>
      <section className={card}>
        <h3 className="font-bold">Merchandising</h3><p className="mt-1 border-b border-stone-200 pb-3 text-xs text-stone-500">Highlight this item in storefront collections.</p>
        <div className="mt-3 grid gap-2"><label className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3 py-3 text-sm"><span><span className="block font-semibold">New</span><span className="text-xs font-normal text-stone-500">Show New Arrival badge</span></span><input name="isNew" type="checkbox" defaultChecked={product?.isNew} /></label><label className="flex items-center justify-between rounded-xl border border-stone-200 bg-stone-50 px-3 py-3 text-sm"><span><span className="block font-semibold">Best Seller</span><span className="text-xs font-normal text-stone-500">Feature in Best Sellers</span></span><input name="isBestSeller" type="checkbox" defaultChecked={product?.isBestSeller} /></label></div>
      </section>
    </aside>
    {error && <p role="alert" className="text-sm text-red-700 md:col-span-2">{error}</p>}
  </form>;
}

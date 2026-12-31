'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { InventoryItem } from '@/lib/dashboard';

const maxStock = 2_147_483_647;
const priceLabel = (value: number) => `₹${value.toLocaleString('en-IN')}`;
const updatedLabel = (value: InventoryItem['stockUpdatedAt']) => value ? new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) : '—';
const validStockDraft = (value: string) => value.trim() !== '' && Number.isSafeInteger(Number(value)) && Number(value) >= 0 && Number(value) <= maxStock;

export default function InventoryAdjustmentTable({ items, returnTo = '/inventory' }: { items: InventoryItem[]; returnTo?: string }) {
  const router = useRouter();
  const [drafts, setDrafts] = useState<Record<number, string>>(() => Object.fromEntries(items.map(item => [item.id, String(item.stock)])));
  const [selected, setSelected] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const dirtyRows = useMemo(() => items.filter(item => {
    const draft = drafts[item.id] ?? String(item.stock);
    return !validStockDraft(draft) || Number(draft) !== item.stock;
  }), [drafts, items]);
  const dirtyRef = useRef(false);
  useEffect(() => {
    dirtyRef.current = dirtyRows.length > 0;
  }, [dirtyRows.length]);

  useEffect(() => {
    const warnBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!dirtyRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    };
    const confirmInternalNavigation = (event: MouseEvent) => {
      if (!dirtyRef.current || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href]');
      const signOutButton = target.closest('button');
      const isSignOut = signOutButton?.textContent?.trim() === 'Sign out';
      const isLocalLink = anchor instanceof HTMLAnchorElement && anchor.target !== '_blank' && anchor.origin === window.location.origin && anchor.href !== window.location.href;
      if (!isLocalLink && !isSignOut) return;
      if (!window.confirm('You have unsaved stock adjustments. Leave this page and discard them?')) {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation();
      } else dirtyRef.current = false;
    };
    window.addEventListener('beforeunload', warnBeforeUnload);
    document.addEventListener('click', confirmInternalNavigation, true);
    return () => {
      window.removeEventListener('beforeunload', warnBeforeUnload);
      document.removeEventListener('click', confirmInternalNavigation, true);
    };
  }, []);

  function changeStock(id: number, raw: string) {
    if (raw === '') { setDrafts(current => ({ ...current, [id]: '' })); return; }
    const value = Number(raw);
    if (!Number.isFinite(value)) return;
    setDrafts(current => ({ ...current, [id]: String(Math.max(0, Math.min(maxStock, value))) }));
    setMessage('');
  }

  function stepStock(id: number, amount: number) {
    const item = items.find(row => row.id === id);
    const value = Number(drafts[id] ?? item?.stock ?? 0);
    if (!Number.isFinite(value)) return;
    changeStock(id, String(Math.max(0, Math.min(maxStock, value + amount))));
  }

  function toggleSelected(id: number) {
    setSelected(current => current.includes(id) ? current.filter(value => value !== id) : [...current, id]);
  }

  function toggleAll(checked: boolean) {
    setSelected(current => checked ? [...new Set([...current, ...items.map(item => item.id)])] : current.filter(id => !items.some(item => item.id === id)));
  }

  function restock() {
    const targets = selected.length ? items.filter(item => selected.includes(item.id)) : items.filter(item => item.stock < 5);
    if (!targets.length) { setMessage('There are no low or out-of-stock items on this page.'); return; }
    if (!window.confirm(`Add 10 units to ${targets.length} ${targets.length === 1 ? 'item' : 'items'}? Changes will remain unsaved until you choose Save adjustments.`)) return;
    const values = targets.map(item => Number(drafts[item.id] ?? item.stock));
    if (targets.some(item => !validStockDraft(drafts[item.id] ?? String(item.stock))) || values.some(value => value > maxStock - 10)) { setMessage('Check the selected stock values before adding 10 units.'); return; }
    setDrafts(current => {
      const next = { ...current };
      targets.forEach((item, index) => { next[item.id] = String(values[index] + 10); });
      return next;
    });
    setMessage('10 units added to the selected rows. Save adjustments to apply them.');
  }

  async function save() {
    if (!dirtyRows.length) return;
    const changes = dirtyRows.map(item => ({ id: item.id, expectedStock: item.stock, stock: Number(drafts[item.id]) }));
    if (dirtyRows.some(item => !validStockDraft(drafts[item.id] ?? String(item.stock))) || changes.some(change => !Number.isSafeInteger(change.stock) || change.stock < 0 || change.stock > maxStock)) { setMessage('Stock must be a whole number from 0 to 2,147,483,647.'); return; }
    setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/inventory/adjustments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ changes }) });
      const result = await response.json() as { error?: string; productId?: number };
      if (!response.ok) { setMessage(result.error ?? 'Could not save adjustments. Your entries are still here.'); return; }
      setSelected([]);
      setMessage(`Saved ${changes.length} ${changes.length === 1 ? 'adjustment' : 'adjustments'}.`);
      router.refresh();
    } catch { setMessage('Could not reach the admin server. Your entries are still here.'); }
    finally { setBusy(false); }
  }

  const allSelected = items.length > 0 && items.every(item => selected.includes(item.id));

  return <section className="mt-5 overflow-hidden rounded-2xl border border-stone-200 bg-white">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-4 py-3 sm:px-5">
      <p className="text-sm text-stone-600">{dirtyRows.length ? `${dirtyRows.length} unsaved ${dirtyRows.length === 1 ? 'change' : 'changes'}` : 'Adjust stock for this page'}</p>
      <div className="flex flex-wrap gap-2"><button type="button" onClick={restock} className="rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-50 sm:text-sm">Restock low items (+10)</button><button type="button" disabled={!dirtyRows.length || busy} onClick={() => void save()} className="rounded-full bg-stone-900 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50 sm:text-sm">{busy ? 'Saving…' : 'Save adjustments'}</button></div>
      {message && <p role="status" className="w-full text-sm text-stone-600">{message}</p>}
    </div>
    <div className="overflow-x-auto"><table className="w-full min-w-[1050px] text-left text-sm">
      <thead className="bg-stone-50 text-[11px] uppercase tracking-wide text-stone-500"><tr><th className="w-10 px-4 py-3"><input type="checkbox" aria-label="Select all products on this page" checked={allSelected} onChange={event => toggleAll(event.target.checked)} /></th><th className="px-3 py-3">Product</th><th className="px-3 py-3">SKU</th><th className="px-3 py-3">Price</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Stock</th><th className="px-3 py-3">Last updated</th><th className="px-4 py-3">Edit</th></tr></thead>
      <tbody>{items.length ? items.map(item => {
        const stockValue = drafts[item.id] ?? String(item.stock);
        const isDirty = !validStockDraft(stockValue) || Number(stockValue) !== item.stock;
        return <tr key={item.id} className={`border-t border-stone-100 ${isDirty ? 'bg-amber-50' : ''}`}>
          <td className="px-4 py-3"><input type="checkbox" aria-label={`Select ${item.title}`} checked={selected.includes(item.id)} onChange={() => toggleSelected(item.id)} /></td>
          <td className="px-3 py-3"><div className="flex min-w-64 items-center gap-3"><Image src={item.imageRef} alt="" width={48} height={48} unoptimized className="h-12 w-12 shrink-0 rounded-lg border border-stone-200 bg-stone-100 object-cover" /><div className="min-w-0"><p className="truncate font-semibold text-stone-900">{item.title}</p><p className="truncate text-xs text-stone-500">{item.categoryName}</p></div></div></td>
          <td className="px-3 py-3 text-stone-600">{item.sku}</td><td className="px-3 py-3">{priceLabel(item.price)}</td><td className="px-3 py-3"><span className={item.isActive ? 'text-emerald-700' : 'text-stone-500'}>{item.isActive ? 'Active' : 'Hidden'}</span></td>
          <td className="px-3 py-3"><div className="flex items-center gap-1"><button type="button" aria-label={`Decrease ${item.title} stock`} onClick={() => stepStock(item.id, -1)} className="h-9 w-9 rounded-lg border border-stone-300 text-lg leading-none hover:bg-stone-50">−</button><input aria-label={`Stock for ${item.title}`} type="number" min="0" max={maxStock} step="1" value={stockValue} onChange={event => changeStock(item.id, event.target.value)} className={`h-9 w-20 rounded-lg border px-2 text-center ${isDirty ? 'border-amber-500 bg-white' : 'border-stone-300 bg-white'}`} /><button type="button" aria-label={`Increase ${item.title} stock`} onClick={() => stepStock(item.id, 1)} className="h-9 w-9 rounded-lg border border-stone-300 text-lg leading-none hover:bg-stone-50">+</button></div></td>
          <td className="whitespace-nowrap px-3 py-3 text-xs text-stone-500">{updatedLabel(item.stockUpdatedAt)}</td><td className="px-4 py-3"><Link href={`/products/${item.id}?${new URLSearchParams({ returnTo })}`} className="font-semibold text-[#9b5530] underline">Edit</Link></td>
        </tr>;
      }) : <tr><td colSpan={8} className="p-10 text-center text-stone-500">No products match these filters.</td></tr>}</tbody>
    </table></div>
  </section>;
}

'use client';

import { useState } from 'react';

export default function StockEditor({ id, initialStock }: { id: number; initialStock: number }) {
  const [stock, setStock] = useState(String(initialStock));
  const [savedStock, setSavedStock] = useState(initialStock);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function save() {
    const value = Number(stock);
    if (!Number.isSafeInteger(value) || value < 0 || value > 2_147_483_647) {
      setMessage('Enter a whole number of zero or more.');
      return;
    }
    setBusy(true); setMessage('');
    try {
      const response = await fetch(`/api/inventory/${id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ stock: value, expectedStock: savedStock }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) { setMessage(result.error ?? 'Could not save stock.'); return; }
      setSavedStock(value); setMessage('Saved.');
    } catch { setMessage('Could not reach the admin server.'); }
    finally { setBusy(false); }
  }

  return <div className="flex flex-wrap items-center gap-2">
    <input aria-label={`Stock for product ${id}`} type="number" min="0" max="2147483647" step="1" value={stock} onChange={event => setStock(event.target.value)} className="w-24 rounded-lg border border-stone-300 px-2.5 py-2" />
    <button type="button" disabled={busy || Number(stock) === savedStock} onClick={() => void save()} className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold hover:bg-stone-50 disabled:opacity-50">{busy ? 'Saving…' : 'Save'}</button>
    {message && <span role="status" className="text-xs text-stone-500">{message}</span>}
  </div>;
}

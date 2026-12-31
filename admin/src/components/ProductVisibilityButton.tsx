'use client';

import { useState } from 'react';

export default function ProductVisibilityButton({ id, active }: { id: number; active: boolean }) {
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function toggle() {
    setBusy(true); setError('');
    try {
      const response = await fetch(`/api/products/${id}/visibility`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isActive: !active }) });
      if (!response.ok) { const result = await response.json() as { error?: string }; setError(result.error ?? 'Could not update product.'); return; }
      window.location.reload();
    } catch { setError('Could not reach the admin server.'); }
    finally { setBusy(false); }
  }
  return <span className="inline-flex items-center gap-2"><button type="button" disabled={busy} onClick={toggle} className="rounded-full border border-stone-300 px-3 py-1 text-xs font-semibold hover:bg-stone-100">{busy ? 'Saving…' : active ? 'Hide' : 'Restore'}</button>{error && <span role="alert" className="text-xs text-red-700">{error}</span>}</span>;
}

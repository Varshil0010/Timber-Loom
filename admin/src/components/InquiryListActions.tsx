'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { InquiryStatus } from '@/lib/inquiry-statuses';

export function CopyInquiryNumber({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(value); setCopied(true); window.setTimeout(() => setCopied(false), 1600); }
    catch { setCopied(false); }
  }
  return <button type="button" onClick={() => void copy()} aria-label={`Copy ${value}`} className="rounded-md border border-stone-200 px-2 py-1 text-[11px] font-semibold text-stone-600 hover:bg-white">{copied ? 'Copied' : 'Copy'}</button>;
}

export function InquiryStatusAction({ inquiryId, status }: { inquiryId: number; status: InquiryStatus }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const nextStatus: InquiryStatus = status === 'New' ? 'Contacted' : 'New';
  async function update() {
    setBusy(true); setError('');
    try {
      const response = await fetch(`/api/inquiries/${inquiryId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: nextStatus }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) { setError(data.error ?? 'Could not update.'); return; }
      router.refresh();
    } catch { setError('Could not update.'); }
    finally { setBusy(false); }
  }
  return <span className="inline-flex flex-col items-start gap-1"><button type="button" disabled={busy} onClick={() => void update()} className="whitespace-nowrap rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-stone-50 disabled:opacity-50">{busy ? 'Saving…' : status === 'New' ? 'Mark contacted' : 'Reopen'}</button>{error && <span role="status" className="text-[11px] text-rose-700">{error}</span>}</span>;
}

export function MarkVisibleContacted({ ids }: { ids: number[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function mark() {
    if (!ids.length || !window.confirm(`Mark these ${ids.length} visible New ${ids.length === 1 ? 'inquiry' : 'inquiries'} as contacted?`)) return;
    setBusy(true); setMessage('');
    try {
      const response = await fetch('/api/inquiries/bulk-contacted', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ids }) });
      const data = await response.json() as { updated?: number; error?: string };
      if (!response.ok) { setMessage(data.error ?? 'Could not update inquiries.'); return; }
      setMessage(`Marked ${data.updated ?? 0} contacted.`); router.refresh();
    } catch { setMessage('Could not update inquiries.'); }
    finally { setBusy(false); }
  }
  return <div className="flex flex-wrap items-center gap-2"><button type="button" disabled={!ids.length || busy} onClick={() => void mark()} className="rounded-full bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-40">{busy ? 'Saving…' : 'Mark visible contacted'}</button>{message && <span role="status" className="text-xs text-stone-500">{message}</span>}</div>;
}

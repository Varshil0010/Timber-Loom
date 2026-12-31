'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { inquiryStatuses, type InquiryStatus } from '@/lib/inquiry-statuses';

export default function InquiryWorkflowForm({ inquiryId, initialStatus, initialNotes }: { inquiryId: number; initialStatus: InquiryStatus; initialNotes: string }) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [notes, setNotes] = useState(initialNotes);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function save() {
    setBusy(true); setMessage('');
    try {
      const response = await fetch(`/api/inquiries/${inquiryId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status, privateNotes: notes }) });
      const data = await response.json() as { error?: string };
      if (!response.ok) { setMessage(data.error ?? 'Could not save inquiry updates.'); return; }
      setMessage('Saved.');
      router.refresh();
    } catch { setMessage('Could not reach the admin server. Your changes remain here.'); }
    finally { setBusy(false); }
  }

  return <section className="rounded-2xl border border-stone-200 bg-white p-5" aria-labelledby="inquiry-workflow-heading">
    <h2 id="inquiry-workflow-heading" className="text-lg font-bold">Follow-up</h2>
    <label className="mt-4 grid gap-1 text-sm font-semibold">Status<select value={status} onChange={event => setStatus(event.target.value as InquiryStatus)} className="min-h-11 rounded-lg border border-stone-300 bg-white px-3">{inquiryStatuses.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
    <label className="mt-4 grid gap-1 text-sm font-semibold">Private notes<textarea value={notes} onChange={event => setNotes(event.target.value)} maxLength={10000} rows={8} placeholder="Internal follow-up notes" className="rounded-lg border border-stone-300 px-3 py-2 font-normal" /></label>
    <div className="mt-3 flex flex-wrap items-center gap-3"><button type="button" disabled={busy} onClick={() => void save()} className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Saving…' : 'Save updates'}</button>{message && <span role="status" className="text-sm text-stone-600">{message}</span>}</div>
  </section>;
}

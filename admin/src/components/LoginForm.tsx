'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginForm() {
  const router = useRouter();
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setBusy(true);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: form.get('username'), password: form.get('password') }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) { setError(result.error ?? 'Could not sign in.'); return; }
      router.push('/'); router.refresh();
    } catch { setError('Could not reach the admin server.'); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="mt-7 grid gap-4">
    <label className="grid gap-1 text-sm font-semibold">Username<input name="username" autoComplete="username" required minLength={3} maxLength={100} className="h-11 rounded-lg border border-stone-300 bg-white px-3 font-normal" /></label>
    <label className="grid gap-1 text-sm font-semibold">Password<input name="password" type="password" autoComplete="current-password" required maxLength={256} className="h-11 rounded-lg border border-stone-300 bg-white px-3 font-normal" /></label>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <button disabled={busy} className="mt-2 h-11 rounded-lg bg-stone-800 px-5 font-semibold text-white disabled:opacity-60">{busy ? 'Signing in…' : 'Sign in'}</button>
  </form>;
}

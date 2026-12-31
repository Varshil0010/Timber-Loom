'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { announceCustomerSessionEvent } from '@/lib/customer-session-events';

export default function LogoutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function logout() {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/customer/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Logout failed.');
      announceCustomerSessionEvent('logout');
      router.replace('/login');
      router.refresh();
    } catch {
      setError('We could not log you out. Please try again.');
    } finally {
      setBusy(false);
    }
  }
  return <div className="flex flex-col items-end gap-1"><button type="button" disabled={busy} onClick={logout} className="h-10 rounded-full border border-brand-border px-5 text-sm font-semibold text-brand-walnut hover:bg-brand-cream">{busy ? 'Signing out…' : 'Log out'}</button>{error && <span role="alert" className="text-xs text-red-700">{error}</span>}</div>;
}

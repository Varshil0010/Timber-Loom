'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { announceCustomerSessionEvent } from '@/lib/customer-session-events';
import { useWishlist } from '@/components/wishlist/WishlistContext';
import { useCart } from '@/components/cart/CartContext';

export default function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const { items: wishlistItems, isHydrated, isServerBacked } = useWishlist();
  const { isHydrated: isCartHydrated } = useCart();
  const router = useRouter(); const [name, setName] = useState(''); const [email, setEmail] = useState(''); const [contactNumber, setContactNumber] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const beforeResponse = await fetch('/api/customer/me', { cache: 'no-store' });
      if (!beforeResponse.ok) throw new Error('Could not check the current session.');
      const before = await beforeResponse.json() as { customer?: unknown };
      const guestProductIds = before.customer || isServerBacked ? [] : wishlistItems.map(item => item.id);
      const response = await fetch(`/api/customer/${mode === 'login' ? 'login' : 'register'}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, contactNumber, password }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) { setError(result.error ?? 'We could not sign you in. Please try again.'); return; }
      if (guestProductIds.length) {
        try {
          const merged = await fetch('/api/customer/wishlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'merge', productIds: guestProductIds }) });
          if (merged.ok) { try { window.localStorage.removeItem('timber-loom-wishlist'); } catch {} }
        } catch { /* The wishlist provider retries the merge from guest storage. */ }
      }
      announceCustomerSessionEvent('login'); router.push('/account'); router.refresh();
    } catch { setError('We could not reach the account service. Please try again.'); }
    finally { setBusy(false); }
  }
  const input = 'mt-1 h-11 w-full rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-walnut focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accent';
  return <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
    {mode === 'register' && <label className="text-sm font-medium text-brand-walnut">Name<input className={input} autoComplete="name" required minLength={2} maxLength={120} value={name} onChange={e => setName(e.target.value)} /></label>}
    <label className="text-sm font-medium text-brand-walnut">Email<input className={input} type="email" autoComplete="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} /></label>
    {mode === 'register' && <label className="text-sm font-medium text-brand-walnut">Contact number<input className={input} type="tel" autoComplete="tel" required maxLength={30} value={contactNumber} onChange={e => setContactNumber(e.target.value)} /></label>}
    <label className="text-sm font-medium text-brand-walnut">Password<input className={input} type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required minLength={mode === 'register' ? 10 : undefined} maxLength={256} value={password} onChange={e => setPassword(e.target.value)} /></label>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    <button type="submit" disabled={busy || !isHydrated || !isCartHydrated} className="h-11 rounded-full bg-brand-accent px-5 text-sm font-semibold text-white hover:bg-brand-walnut disabled:opacity-60">{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
    <p className="text-center text-sm text-brand-sage">{mode === 'login' ? <>New here? <Link className="font-semibold text-brand-accent" href="/register">Create an account</Link></> : <>Already have an account? <Link className="font-semibold text-brand-accent" href="/login">Log in</Link></>}</p>
  </form>;
}

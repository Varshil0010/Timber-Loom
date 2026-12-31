'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { subscribeCustomerSessionEvents } from '@/lib/customer-session-events';

export default function AccountLink() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    let alive = true;
    let sequence = 0;
    const refresh = () => {
      const current = ++sequence;
      void fetch('/api/customer/me', { cache: 'no-store' }).then(response => response.json()).then(data => {
        if (alive && current === sequence) setSignedIn(Boolean(data.customer));
      }).catch(() => { if (alive && current === sequence) setSignedIn(false); });
    };
    const unsubscribe = subscribeCustomerSessionEvents(type => {
      if (type === 'logout') setSignedIn(false);
      refresh();
    });
    refresh();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') refresh(); }, 30_000);
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => { alive = false; unsubscribe(); window.clearInterval(timer); window.removeEventListener('pageshow', refresh); document.removeEventListener('visibilitychange', refresh); };
  }, []);
  return <Link href={signedIn ? '/account' : '/login'} className="relative flex h-11 w-11 items-center justify-center rounded-xl border border-brand-border bg-brand-cream text-brand-walnut transition-colors hover:bg-white" aria-label={signedIn ? 'My Account' : 'Customer login'}>
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6" /></svg>
  </Link>;
}

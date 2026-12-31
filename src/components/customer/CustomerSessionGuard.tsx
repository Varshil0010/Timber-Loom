'use client';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { subscribeCustomerSessionEvents } from '@/lib/customer-session-events';

export default function CustomerSessionGuard({ customerId, children }: { customerId: number; children: ReactNode }) {
  const router = useRouter();
  const [valid, setValid] = useState(false);
  const requestSequence = useRef(0);
  const check = useCallback(() => {
    const current = ++requestSequence.current;
    void fetch('/api/customer/me', { cache: 'no-store' }).then(response => response.json()).then(data => {
      if (current !== requestSequence.current) return;
      const currentId = Number(data.customer?.id);
      if (currentId === customerId) { setValid(true); return; }
      setValid(false);
      if (!Number.isSafeInteger(currentId) || currentId < 1) router.replace('/login');
      else router.refresh();
    }).catch(() => { if (current === requestSequence.current) setValid(false); });
  }, [customerId, router]);

  useEffect(() => {
    let active = true;
    const checkActive = () => { if (active) check(); };
    const unsubscribe = subscribeCustomerSessionEvents(type => {
      requestSequence.current += 1;
      setValid(false);
      if (type === 'logout') router.replace('/login');
      else checkActive();
    });
    checkActive();
    const timer = window.setInterval(checkActive, 30_000);
    window.addEventListener('pageshow', checkActive);
    document.addEventListener('visibilitychange', checkActive);
    return () => { active = false; unsubscribe(); window.clearInterval(timer); window.removeEventListener('pageshow', checkActive); document.removeEventListener('visibilitychange', checkActive); };
  }, [check, router]);

  return <div hidden={!valid} aria-hidden={!valid}>{children}</div>;
}

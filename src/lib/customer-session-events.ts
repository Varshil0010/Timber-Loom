'use client';

const signalKey = 'timber-loom-customer-session-event';
export type CustomerSessionEvent = 'login' | 'logout';

export function announceCustomerSessionEvent(type: CustomerSessionEvent) {
  window.dispatchEvent(new CustomEvent('customer-auth-changed', { detail: type }));
  try { window.localStorage.setItem(signalKey, `${type}:${Date.now()}:${Math.random()}`); } catch {}
}

export function subscribeCustomerSessionEvents(listener: (type: CustomerSessionEvent) => void) {
  const onLocal = (event: Event) => listener((event as CustomEvent<CustomerSessionEvent>).detail);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== signalKey || !event.newValue) return;
    const type = event.newValue.startsWith('logout:') ? 'logout' : 'login';
    listener(type);
  };
  window.addEventListener('customer-auth-changed', onLocal);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener('customer-auth-changed', onLocal);
    window.removeEventListener('storage', onStorage);
  };
}

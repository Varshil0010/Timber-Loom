'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

type Consent = 'pending' | 'accepted' | 'rejected';

export default function GoogleAnalyticsConsent({ measurementId, initialConsent }: { measurementId?: string; initialConsent: Consent }) {
  const pathname = usePathname();
  const [consent, setConsent] = useState<Consent>(initialConsent);
  const initializedId = useRef<string | null>(null);

  useEffect(() => {
    if (consent !== 'accepted' || !measurementId || !/^G-[A-Z0-9]+$/i.test(measurementId)) return;
    if (!window.gtag) {
      window.dataLayer = window.dataLayer ?? [];
      // GA's queue convention stores the arguments object itself.
      // eslint-disable-next-line prefer-rest-params
      window.gtag = function gtag() { window.dataLayer?.push(arguments); };
    }
    if (initializedId.current !== measurementId) {
      initializedId.current = measurementId;
      window.gtag('js', new Date());
      window.gtag('config', measurementId, {
        send_page_view: false,
        page_location: `${window.location.origin}${pathname}`,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
      });
    }
    const scriptId = 'google-analytics-gtag';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      document.head.appendChild(script);
    }
    const safeLocation = `${window.location.origin}${pathname}`;
    window.gtag('set', 'page_location', safeLocation);
    window.gtag('event', 'page_view', { page_path: pathname, page_location: safeLocation });
  }, [consent, measurementId, pathname]);

  if (!measurementId || !/^G-[A-Z0-9]+$/i.test(measurementId) || consent !== 'pending') return null;

  function saveConsent(value: Exclude<Consent, 'pending'>) {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `tl_ga_consent=${value}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
    setConsent(value);
  }

  return <aside aria-label="Cookie choices" className="fixed inset-x-3 bottom-3 z-[100] mx-auto flex max-w-3xl flex-col gap-4 rounded-2xl border border-brand-border bg-white p-4 shadow-2xl sm:flex-row sm:items-center sm:justify-between sm:px-5">
    <p className="text-sm leading-relaxed text-brand-walnut">Optional analytics cookies help us understand store use. Google Analytics loads only if you accept. No contact details or search text are sent.</p>
    <div className="flex shrink-0 gap-2"><button type="button" onClick={() => saveConsent('rejected')} className="rounded-full border border-brand-border px-4 py-2 text-sm font-semibold text-brand-walnut">Reject</button><button type="button" onClick={() => saveConsent('accepted')} className="rounded-full bg-brand-accent px-4 py-2 text-sm font-semibold text-white">Accept</button></div>
  </aside>;
}

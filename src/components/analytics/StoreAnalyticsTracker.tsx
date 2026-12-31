'use client';

import { useEffect, useRef } from 'react';
import { trackStoreAnalyticsEvent, type StoreAnalyticsEvent } from '@/lib/store-analytics';

export default function StoreAnalyticsTracker({ event, eventKey }: { event: StoreAnalyticsEvent; eventKey?: string }) {
  const sentKey = useRef<string | null>(null);
  const currentKey = eventKey ?? JSON.stringify(event);
  useEffect(() => {
    if (sentKey.current === currentKey) return;
    sentKey.current = currentKey;
    trackStoreAnalyticsEvent(event);
  }, [currentKey, event]);
  return null;
}

export type StoreAnalyticsEvent =
  | { type: 'category-view' | 'category-click'; categorySlug: string }
  | { type: 'product-view' | 'inquiry-click'; entityId?: number }
  | { type: 'search-no-results' };

export function trackStoreAnalyticsEvent(event: StoreAnalyticsEvent): void {
  if (typeof window === 'undefined') return;
  const eventNames: Record<StoreAnalyticsEvent['type'], string> = {
    'category-view': 'category_view',
    'category-click': 'category_click',
    'product-view': 'product_view',
    'inquiry-click': 'inquiry_click',
    'search-no-results': 'search_no_results',
  };
  const gaParams: Record<string, string | number> = { page_location: `${window.location.origin}${window.location.pathname}` };
  if ('categorySlug' in event) gaParams.category_slug = event.categorySlug;
  if ('entityId' in event && event.entityId) gaParams.product_id = event.entityId;
  try {
    window.gtag?.('event', eventNames[event.type], gaParams);
  } catch {
    // GA is optional and must not affect first-party tracking or navigation.
  }
  try {
    void fetch('/api/analytics/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Analytics is best-effort and must not block storefront actions.
  }
}

export function trackSubmittedSearch(term: string): void {
  if (typeof window === 'undefined') return;
  try {
    void fetch('/api/analytics/searches', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ term }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // Submitted-search analytics is best-effort too.
  }
}

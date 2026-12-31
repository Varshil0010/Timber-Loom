import { getPool } from '@/lib/db';
import { shouldIgnoreStoreAnalyticsRequest } from '@/lib/analytics-privacy';

type EventType = 'category-view' | 'category-click' | 'product-view' | 'inquiry-click' | 'search-no-results';
const allowedTypes = new Set<EventType>(['category-view', 'category-click', 'product-view', 'inquiry-click', 'search-no-results']);
export async function POST(request: Request) {
  try {
    const pool = await getPool();
    if (!pool) return new Response(null, { status: 204 });
    if (await shouldIgnoreStoreAnalyticsRequest(request, pool)) return new Response(null, { status: 204 });
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object') return new Response(null, { status: 204 });
    const value = body as Record<string, unknown>;
    if (typeof value.type !== 'string' || !allowedTypes.has(value.type as EventType)) return new Response(null, { status: 204 });
    const type = value.type as EventType;
    let entityId: number | null = null;
    if (type === 'category-view' || type === 'category-click') {
      if (typeof value.categorySlug !== 'string' || !/^[a-z0-9-]{1,100}$/.test(value.categorySlug)) return new Response(null, { status: 204 });
      const category = await pool.request().input('slug', value.categorySlug).query('SELECT TOP (1) id FROM dbo.Categories WHERE slug=@slug AND isVisible=1');
      if (!category.recordset.length) return new Response(null, { status: 204 });
      entityId = Number((category.recordset[0] as { id: number }).id);
    } else if (type === 'product-view' || type === 'inquiry-click') {
      if (value.entityId !== undefined) {
        if (typeof value.entityId !== 'number' || !Number.isSafeInteger(value.entityId) || value.entityId < 1) return new Response(null, { status: 204 });
        entityId = value.entityId;
      }
      if (type === 'product-view' && entityId === null) return new Response(null, { status: 204 });
    }
    if (entityId === null) await pool.request().input('eventType', type).query('INSERT INTO dbo.StoreAnalyticsEvents(eventType,entityId) VALUES(@eventType,NULL)');
    else await pool.request().input('eventType', type).input('entityId', entityId).query('INSERT INTO dbo.StoreAnalyticsEvents(eventType,entityId) VALUES(@eventType,@entityId)');
  } catch {
    // The storefront never depends on analytics storage or request success.
  }
  return new Response(null, { status: 204 });
}

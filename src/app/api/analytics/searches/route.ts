import { getPool } from '@/lib/db';
import { shouldIgnoreStoreAnalyticsRequest, isSensitiveSearchTerm } from '@/lib/analytics-privacy';
import { getSearchResults } from '@/lib/queries/search';

export async function POST(request: Request) {
  try {
    const pool = await getPool();
    if (!pool || await shouldIgnoreStoreAnalyticsRequest(request, pool)) return new Response(null, { status: 204 });
    const body: unknown = await request.json();
    if (!body || typeof body !== 'object' || typeof (body as Record<string, unknown>).term !== 'string') return new Response(null, { status: 204 });
    const rawTerm = (body as { term: string }).term.trim().replace(/\s+/g, ' ');
    if (!rawTerm || rawTerm.length > 120 || isSensitiveSearchTerm(rawTerm)) return new Response(null, { status: 204 });
    const term = rawTerm.toLocaleLowerCase('en-IN');
    const results = await getSearchResults(rawTerm, { page: 1 });
    const hasResults = results.total > 0;
    await pool.request().input('term', term).input('hasResults', hasResults).query('INSERT INTO dbo.StoreSearchTerms(term,hasResults) VALUES(@term,@hasResults)');
    if (!hasResults) await pool.request().query("INSERT INTO dbo.StoreAnalyticsEvents(eventType,entityId) VALUES(N'search-no-results',NULL)");
  } catch {
    // Search submissions and storefront navigation do not depend on analytics writes.
  }
  return new Response(null, { status: 204 });
}

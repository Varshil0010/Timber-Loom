import 'server-only';
import { getPool } from '@/lib/db';

export interface AnalyticsRange {
  label: string;
  start: Date;
  end: Date;
}

export interface StoreAnalyticsSummary {
  totals: Record<'category-view' | 'category-click' | 'product-view' | 'inquiry-click' | 'search-no-results', number>;
  categories: Array<{ id: number; name: string; views: number; clicks: number }>;
  products: Array<{ id: number; name: string; views: number }>;
  searchSubmissions: number;
  topSearchTerms: Array<{ term: string; searches: number }>;
  zeroResultQueries: Array<{ term: string; searches: number }>;
}

function indiaStartOfToday(now: Date): Date {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
  const part = (type: string) => parts.find(item => item.type === type)?.value ?? '';
  return new Date(`${part('year')}-${part('month')}-${part('day')}T00:00:00+05:30`);
}

export function getIndiaAnalyticsRanges(now = new Date()): AnalyticsRange[] {
  const today = indiaStartOfToday(now);
  return [
    { label: 'Today (India time)', start: today, end: now },
    { label: 'Last 7 days (India time)', start: new Date(today.getTime() - 6 * 86_400_000), end: now },
    { label: 'Last 30 days (India time)', start: new Date(today.getTime() - 29 * 86_400_000), end: now },
  ];
}

export async function getStoreAnalytics(range: AnalyticsRange): Promise<StoreAnalyticsSummary> {
  const pool = await getPool();
  const totalsResult = await pool.request().input('start', range.start).input('end', range.end).query(`
    SELECT eventType,COUNT_BIG(1) AS total FROM dbo.StoreAnalyticsEvents
    WHERE createdAt>=@start AND createdAt<=@end GROUP BY eventType
  `);
  const categoryResult = await pool.request().input('start', range.start).input('end', range.end).query(`
    SELECT c.id,c.name,
      SUM(CASE WHEN e.eventType=N'category-view' THEN CONVERT(BIGINT,1) ELSE CONVERT(BIGINT,0) END) AS views,
      SUM(CASE WHEN e.eventType=N'category-click' THEN CONVERT(BIGINT,1) ELSE CONVERT(BIGINT,0) END) AS clicks
    FROM dbo.StoreAnalyticsEvents e JOIN dbo.Categories c ON c.id=e.entityId
    WHERE e.createdAt>=@start AND e.createdAt<=@end AND e.eventType IN (N'category-view',N'category-click')
    GROUP BY c.id,c.name ORDER BY views DESC,clicks DESC,c.name
  `);
  const productResult = await pool.request().input('start', range.start).input('end', range.end).query(`
    SELECT p.id,p.title AS name,COUNT_BIG(1) AS views
    FROM dbo.StoreAnalyticsEvents e JOIN dbo.Products p ON p.id=e.entityId
    WHERE e.createdAt>=@start AND e.createdAt<=@end AND e.eventType=N'product-view'
    GROUP BY p.id,p.title ORDER BY views DESC,p.title OFFSET 0 ROWS FETCH NEXT 12 ROWS ONLY
  `);
  const searchTermsResult = await pool.request().input('start', range.start).input('end', range.end).query(`
    SELECT term,COUNT_BIG(1) AS searches FROM dbo.StoreSearchTerms
    WHERE createdAt>=@start AND createdAt<=@end GROUP BY term
    ORDER BY searches DESC,term OFFSET 0 ROWS FETCH NEXT 10 ROWS ONLY
  `);
  const zeroQueriesResult = await pool.request().input('start', range.start).input('end', range.end).query(`
    SELECT term,COUNT_BIG(1) AS searches FROM dbo.StoreSearchTerms
    WHERE createdAt>=@start AND createdAt<=@end AND hasResults=0 GROUP BY term
    ORDER BY searches DESC,term OFFSET 0 ROWS FETCH NEXT 10 ROWS ONLY
  `);
  const searchCountResult = await pool.request().input('start', range.start).input('end', range.end).query(`
    SELECT COUNT_BIG(1) AS total FROM dbo.StoreSearchTerms WHERE createdAt>=@start AND createdAt<=@end
  `);
  const totals: StoreAnalyticsSummary['totals'] = { 'category-view': 0, 'category-click': 0, 'product-view': 0, 'inquiry-click': 0, 'search-no-results': 0 };
  for (const row of totalsResult.recordset as Array<{ eventType: keyof StoreAnalyticsSummary['totals']; total: number | string }>) {
    if (row.eventType in totals) totals[row.eventType] = Number(row.total);
  }
  return {
    totals,
    categories: (categoryResult.recordset as Array<{ id: number; name: string; views: number | string; clicks: number | string }>).map(row => ({ id: row.id, name: row.name, views: Number(row.views), clicks: Number(row.clicks) })),
    products: (productResult.recordset as Array<{ id: number; name: string; views: number | string }>).map(row => ({ id: row.id, name: row.name, views: Number(row.views) })),
    searchSubmissions: Number((searchCountResult.recordset[0] as { total: number | string }).total),
    topSearchTerms: (searchTermsResult.recordset as Array<{ term: string; searches: number | string }>).map(row => ({ term: row.term, searches: Number(row.searches) })),
    zeroResultQueries: (zeroQueriesResult.recordset as Array<{ term: string; searches: number | string }>).map(row => ({ term: row.term, searches: Number(row.searches) })),
  };
}

export interface DailyAnalyticsEvent {
  dateKey: string;
  categoryClicks: number;
  inquiryClicks: number;
}

function indiaDateKey(value: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(value);
  const part = (type: string) => parts.find(item => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export async function getDailyAnalyticsTrend(now = new Date()): Promise<DailyAnalyticsEvent[]> {
  const range = getIndiaAnalyticsRanges(now)[1];
  const days = Array.from({ length: 7 }, (_, index) => ({ dateKey: indiaDateKey(new Date(range.start.getTime() + index * 86_400_000)), categoryClicks: 0, inquiryClicks: 0 }));
  const pool = await getPool();
  const result = await pool.request().input('start', range.start).input('end', range.end).query(`
    SELECT CONVERT(VARCHAR(10),CONVERT(DATE,DATEADD(MINUTE,330,createdAt)),23) AS dateKey,
      SUM(CASE WHEN eventType=N'category-click' THEN CONVERT(BIGINT,1) ELSE CONVERT(BIGINT,0) END) AS categoryClicks,
      SUM(CASE WHEN eventType=N'inquiry-click' THEN CONVERT(BIGINT,1) ELSE CONVERT(BIGINT,0) END) AS inquiryClicks
    FROM dbo.StoreAnalyticsEvents
    WHERE createdAt>=@start AND createdAt<=@end AND eventType IN (N'category-click',N'inquiry-click')
    GROUP BY CONVERT(DATE,DATEADD(MINUTE,330,createdAt))
  `);
  const values = new Map((result.recordset as Array<{ dateKey: string; categoryClicks: number | string; inquiryClicks: number | string }>).map(row => [row.dateKey.trim(), { categoryClicks: Number(row.categoryClicks), inquiryClicks: Number(row.inquiryClicks) }]));
  return days.map(day => {
    const value = values.get(day.dateKey);
    return { dateKey: day.dateKey, categoryClicks: value?.categoryClicks ?? 0, inquiryClicks: value?.inquiryClicks ?? 0 };
  });
}

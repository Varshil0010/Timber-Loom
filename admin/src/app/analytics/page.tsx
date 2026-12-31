import Link from 'next/link';
import { redirect } from 'next/navigation';
import AdminHeader from '@/components/AdminHeader';
import { currentAdmin } from '@/lib/auth';
import { getDailyAnalyticsTrend, getIndiaAnalyticsRanges, getStoreAnalytics } from '@/lib/analytics';

type Period = 'today' | '7d' | '30d';
type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const periodLabels: Record<Period, string> = { today: 'Today', '7d': 'Last 7 days', '30d': 'Last 30 days' };

function MetricIcon({ type }: { type: number }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 text-stone-500" {...common}>
    {type === 0 && <><path d="M2.5 12s3.4-6 9.5-6 9.5 6 9.5 6-3.4 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" /></>}
    {type === 1 && <><path d="M4 19V5m0 14h16" /><path d="m7 15 4-4 3 2 5-6" /><path d="M16 7h3v3" /></>}
    {type === 2 && <><rect x="4" y="3.5" width="16" height="17" rx="2" /><path d="M8 8h8M8 12h8M8 16h4" /></>}
    {type === 3 && <><path d="M4 5.5h16v11H9l-5 3v-14Z" /><path d="M8 9.5h8M8 12.5h5" /></>}
    {type === 4 && <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5M8 10.5h5" /></>}
  </svg>;
}

function Bar({ value, max, tone = 'bg-[#9b5530]' }: { value: number; max: number; tone?: string }) {
  const width = value > 0 ? Math.max(3, Math.round((value / Math.max(max, 1)) * 100)) : 0;
  return <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-stone-100"><div className={`h-full rounded-full ${tone}`} style={{ width: `${width}%` }} /></div>;
}

function EmptyState({ title }: { title: string }) {
  return <div className="flex min-h-36 flex-col items-center justify-center px-4 text-center">
    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-stone-50 text-stone-500"><MetricIcon type={2} /></span>
    <p className="mt-3 text-sm font-semibold text-stone-800">{title}</p>
    <p className="mt-1 max-w-xs text-xs leading-relaxed text-stone-500">Storefront events will appear here as visitors browse.</p>
  </div>;
}

function dateLabel(dateKey: string): string {
  return new Date(`${dateKey}T00:00:00+05:30`).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'short', day: '2-digit', month: 'short' });
}

export default async function AnalyticsPage({ searchParams }: { searchParams: SearchParams }) {
  const admin = await currentAdmin();
  if (!admin) redirect('/login');
  const params = await searchParams;
  const periodValue = Array.isArray(params.period) ? params.period[0] : params.period;
  const period: Period = periodValue === '7d' || periodValue === '30d' ? periodValue : 'today';
  const ranges = getIndiaAnalyticsRanges();
  const [summaries, dailyTrend] = await Promise.all([Promise.all(ranges.map(range => getStoreAnalytics(range))), getDailyAnalyticsTrend()]);
  const activeIndex = period === 'today' ? 0 : period === '7d' ? 1 : 2;
  const selected = summaries[activeIndex];
  const maxCategoryViews = Math.max(1, ...selected.categories.map(item => item.views));
  const maxCategoryClicks = Math.max(1, ...selected.categories.map(item => item.clicks));
  const maxProductViews = Math.max(1, ...selected.products.map(item => item.views));
  const maxDailyClick = Math.max(1, ...dailyTrend.flatMap(item => [item.categoryClicks, item.inquiryClicks]));
  const stats = [
    { label: 'Category views', value: selected.totals['category-view'] },
    { label: 'Category clicks', value: selected.totals['category-click'] },
    { label: 'Product views', value: selected.totals['product-view'] },
    { label: 'Inquiry clicks', value: selected.totals['inquiry-click'] },
    { label: 'No-result searches', value: selected.totals['search-no-results'] },
  ];

  return <>
    <AdminHeader username={admin.username} active="analytics" />
    <main className="mx-auto w-full max-w-[1440px] px-5 py-7 md:px-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2"><p className="text-sm text-stone-500">Store activity</p><span className="rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-600">India time (IST)</span></div>
          <h1 className="mt-1 text-3xl font-bold">Analytics</h1>
          <p className="mt-1 text-sm text-stone-600">Anonymous storefront activity for the selected period.</p>
        </div>
        <nav aria-label="Analytics period" className="inline-flex w-fit max-w-full flex-wrap rounded-full border border-stone-200 bg-white p-1">
          {(['today', '7d', '30d'] as const).map(value => <Link key={value} href={`/analytics?period=${value}`} aria-current={period === value ? 'page' : undefined} className={`rounded-full px-4 py-2 text-xs font-semibold sm:text-sm ${period === value ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-50'}`}>{periodLabels[value]}</Link>)}
        </nav>
      </div>

      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
        {stats.map((stat, index) => <li key={stat.label} className="rounded-2xl border border-stone-200 bg-white p-4">
          <div className="flex items-center justify-between gap-2"><p className="text-xs font-medium text-stone-500">{stat.label}</p><MetricIcon type={index} /></div>
          <p className="mt-2 text-2xl font-bold text-stone-900">{stat.value}</p>
        </li>)}
      </ul>

      <div className="mt-5 grid gap-4 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
        <section className="min-w-0 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5" aria-labelledby="daily-trend-title">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 id="daily-trend-title" className="font-bold">Daily event trend</h2><p className="mt-1 text-xs text-stone-500">Category and inquiry clicks across the last 7 days (IST)</p></div><div className="flex gap-3 text-[11px] text-stone-600"><span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-[#9b5530]" />Category clicks</span><span className="inline-flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-emerald-700" />Inquiry clicks</span></div></div>
          <div className="mt-5 grid grid-cols-7 gap-1.5 sm:gap-3">{dailyTrend.map(day => <div key={day.dateKey} aria-label={`${dateLabel(day.dateKey)}: ${day.categoryClicks} category clicks, ${day.inquiryClicks} inquiry clicks`} className="min-w-0 text-center">
            <div className="flex h-28 items-end justify-center gap-1 rounded-lg bg-stone-50 px-1 pb-1"><span title={`${day.categoryClicks} category clicks`} className="w-2.5 rounded-t bg-[#9b5530] sm:w-4" style={{ height: `${day.categoryClicks ? Math.max(7, Math.round(day.categoryClicks / maxDailyClick * 100)) : 2}%` }} /><span title={`${day.inquiryClicks} inquiry clicks`} className="w-2.5 rounded-t bg-emerald-700 sm:w-4" style={{ height: `${day.inquiryClicks ? Math.max(7, Math.round(day.inquiryClicks / maxDailyClick * 100)) : 2}%` }} /></div>
            <p className="mt-2 truncate text-[10px] text-stone-600 sm:text-xs">{dateLabel(day.dateKey)}</p><p className="mt-0.5 text-[10px] text-stone-500">{day.categoryClicks} / {day.inquiryClicks}</p>
          </div>)}</div>
        </section>
        <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5" aria-labelledby="activity-summary-title">
          <h2 id="activity-summary-title" className="font-bold">Activity summary</h2><p className="mt-1 text-xs text-stone-500">{periodLabels[period]} · India time</p>
          <div className="mt-4 grid gap-3">{[
            ['Category views', selected.totals['category-view'], 'bg-stone-800'],
            ['Category clicks', selected.totals['category-click'], 'bg-[#9b5530]'],
            ['Product views', selected.totals['product-view'], 'bg-stone-500'],
            ['Inquiry clicks', selected.totals['inquiry-click'], 'bg-emerald-700'],
          ].map(([label, value, tone]) => <div key={String(label)}><div className="mb-1 flex justify-between gap-3 text-xs"><span className="font-medium text-stone-700">{label}</span><span className="text-stone-500">{value}</span></div><Bar value={Number(value)} max={Math.max(1, selected.totals['category-view'], selected.totals['category-click'], selected.totals['product-view'], selected.totals['inquiry-click'])} tone={String(tone)} /></div>)}</div>
        </section>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        <section className="min-w-0 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5" aria-labelledby="category-activity-title">
          <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 id="category-activity-title" className="font-bold">Category activity</h2><p className="mt-1 text-xs text-stone-500">{periodLabels[period]} · India time</p></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">{selected.categories.length} active {selected.categories.length === 1 ? 'category' : 'categories'}</span></div>
          {selected.categories.length ? <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[390px] text-left text-sm"><thead className="border-y border-stone-100 bg-stone-50 text-[11px] uppercase tracking-wide text-stone-500"><tr><th className="px-3 py-2">Category</th><th className="w-28 px-3 py-2">Views</th><th className="w-28 px-3 py-2">Clicks</th></tr></thead><tbody>{selected.categories.map(item => <tr key={item.id} className="border-b border-stone-100 last:border-0"><td className="px-3 py-3 font-medium">{item.name}</td><td className="px-3 py-3">{item.views}<Bar value={item.views} max={maxCategoryViews} /></td><td className="px-3 py-3">{item.clicks}<Bar value={item.clicks} max={maxCategoryClicks} tone="bg-emerald-700" /></td></tr>)}</tbody></table></div> : <EmptyState title="No category activity in this range" />}
        </section>

        <section className="min-w-0 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5" aria-labelledby="product-views-title">
          <div className="flex flex-wrap items-start justify-between gap-2"><div><h2 id="product-views-title" className="font-bold">Product views</h2><p className="mt-1 text-xs text-stone-500">{periodLabels[period]} · India time</p></div><span className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-700">{selected.totals['product-view']} views</span></div>
          {selected.products.length ? <div className="mt-3 overflow-x-auto"><table className="w-full min-w-[300px] text-left text-sm"><thead className="border-y border-stone-100 bg-stone-50 text-[11px] uppercase tracking-wide text-stone-500"><tr><th className="px-3 py-2">Product</th><th className="w-28 px-3 py-2">Views</th></tr></thead><tbody>{selected.products.map(item => <tr key={item.id} className="border-b border-stone-100 last:border-0"><td className="px-3 py-3 font-medium">{item.name}</td><td className="px-3 py-3">{item.views}<Bar value={item.views} max={maxProductViews} /></td></tr>)}</tbody></table></div> : <EmptyState title="No product views in this range" />}
        </section>
      </div>

      <div className="mt-5 grid gap-4 xl:grid-cols-2">
        <section className="min-w-0 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5" aria-labelledby="top-search-terms-title">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 id="top-search-terms-title" className="font-bold">Top search terms</h2><p className="mt-1 text-xs text-stone-500">Most frequent submitted storefront searches</p></div><span className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-semibold text-stone-700">{selected.searchSubmissions} searches</span></div>
          {selected.topSearchTerms.length ? <ol className="mt-3 divide-y divide-stone-100">{selected.topSearchTerms.map((item, index) => <li key={item.term} className="flex items-center justify-between gap-3 py-2.5 text-sm"><span className="min-w-0 truncate"><span className="mr-2 text-xs text-stone-400">{index + 1}.</span>{item.term}</span><span className="shrink-0 text-xs text-stone-500">{item.searches} {item.searches === 1 ? 'search' : 'searches'}</span></li>)}</ol> : <EmptyState title="No submitted search terms in this range" />}
        </section>
        <section className="min-w-0 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5" aria-labelledby="zero-result-queries-title">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 id="zero-result-queries-title" className="font-bold">Zero-result queries</h2><p className="mt-1 text-xs text-stone-500">Submitted searches that matched no products</p></div><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">{selected.totals['search-no-results']} missed</span></div>
          {selected.zeroResultQueries.length ? <ol className="mt-3 divide-y divide-stone-100">{selected.zeroResultQueries.map((item, index) => <li key={item.term} className="flex items-center justify-between gap-3 py-2.5 text-sm"><span className="min-w-0 truncate"><span className="mr-2 text-xs text-stone-400">{index + 1}.</span>{item.term}</span><span className="shrink-0 text-xs text-stone-500">{item.searches} {item.searches === 1 ? 'search' : 'searches'}</span></li>)}</ol> : <EmptyState title="No zero-result queries in this range" />}
        </section>
      </div>

      <section className="mt-5 overflow-hidden rounded-2xl border border-stone-200 bg-white" aria-labelledby="period-comparison-title">
        <h2 id="period-comparison-title" className="px-4 pb-2 pt-4 font-bold sm:px-5">Period comparison <span className="text-xs font-normal text-stone-500">(India time)</span></h2>
        <div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-xs sm:text-sm"><thead className="bg-stone-50 text-[10px] uppercase tracking-wide text-stone-500 sm:text-[11px]"><tr><th className="px-4 py-3">Timeframe</th><th className="px-3 py-3">Category views</th><th className="px-3 py-3">Category clicks</th><th className="px-3 py-3">Product views</th><th className="px-3 py-3">Inquiry clicks</th><th className="px-3 py-3">No-result searches</th></tr></thead><tbody>{summaries.map((summary, index) => <tr key={ranges[index].label} className="border-t border-stone-100"><th scope="row" className="whitespace-nowrap px-4 py-3 font-semibold">{periodLabels[(['today', '7d', '30d'] as const)[index]]}</th><td className="px-3 py-3">{summary.totals['category-view']}</td><td className="px-3 py-3">{summary.totals['category-click']}</td><td className="px-3 py-3">{summary.totals['product-view']}</td><td className="px-3 py-3">{summary.totals['inquiry-click']}</td><td className="px-3 py-3">{summary.totals['search-no-results']}</td></tr>)}</tbody></table></div>
      </section>

    </main>
  </>;
}

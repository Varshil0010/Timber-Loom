import Link from 'next/link';
import { redirect } from 'next/navigation';
import AdminHeader from '@/components/AdminHeader';
import { CopyInquiryNumber, InquiryStatusAction, MarkVisibleContacted } from '@/components/InquiryListActions';
import { currentAdmin } from '@/lib/auth';
import { getInquiriesPage, getInquiryOverview, type InquiryFilters } from '@/lib/inquiries';
import { formatInquiryDuration, getInquiryResponseLabel } from '@/lib/inquiry-time';
import { inquiryStatuses, type InquiryStatus } from '@/lib/inquiry-statuses';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const first = (value: string | string[] | undefined) => Array.isArray(value) ? value[0] ?? '' : value ?? '';
const validDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(`${value}T00:00:00.000Z`).valueOf());
const dateLabel = (value: Date | string) => new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0] ?? '').join('').toUpperCase() || '?';
}

export default async function InquiriesPage({ searchParams }: { searchParams: SearchParams }) {
  const admin = await currentAdmin();
  if (!admin) redirect('/login');
  const params = await searchParams;
  const search = first(params.search).trim().slice(0, 120);
  const statusValue = first(params.status);
  const status = inquiryStatuses.find(value => value === statusValue) as InquiryStatus | undefined;
  let dateFrom = first(params.dateFrom);
  let dateTo = first(params.dateTo);
  if (!validDate(dateFrom)) dateFrom = '';
  if (!validDate(dateTo)) dateTo = '';
  if (dateFrom && dateTo && dateFrom > dateTo) [dateFrom, dateTo] = [dateTo, dateFrom];
  const rawPage = Number(first(params.page) || '1');
  const requestedPage = Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const filters: InquiryFilters = { search, status, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined };
  const unfilteredStatusFilters: InquiryFilters = { search, dateFrom: dateFrom || undefined, dateTo: dateTo || undefined };
  const [result, overview] = await Promise.all([getInquiriesPage(filters, requestedPage), getInquiryOverview(unfilteredStatusFilters)]);
  const visibleNewIds = result.inquiries.filter(inquiry => inquiry.status === 'New').map(inquiry => inquiry.id);
  const tabHref = (tabStatus?: InquiryStatus) => {
    const query = new URLSearchParams();
    if (search) query.set('search', search);
    if (dateFrom) query.set('dateFrom', dateFrom);
    if (dateTo) query.set('dateTo', dateTo);
    if (tabStatus) query.set('status', tabStatus);
    const value = query.toString();
    return value ? `/inquiries?${value}` : '/inquiries';
  };
  const pageHref = (page: number) => {
    const query = new URL(tabHref(status), 'http://admin.local').searchParams;
    query.set('page', String(page));
    return `/inquiries?${query.toString()}`;
  };
  const average = overview.metrics.averageSeconds;
  const cards = [
    { label: 'Total inquiries', value: String(overview.metrics.total), detail: 'Last 7 days' },
    { label: 'Awaiting response', value: String(overview.metrics.awaiting), detail: 'New' },
    { label: 'Contacted', value: String(overview.metrics.contacted), detail: 'First response sent' },
    { label: 'Replied within 4h', value: overview.metrics.withinTargetPercent === null ? '—' : `${overview.metrics.withinTargetPercent}%`, detail: `Average ${average === null ? '—' : formatInquiryDuration(average)}` },
  ];

  return <>
    <AdminHeader username={admin.username} active="inquiries" />
    <main className="mx-auto w-full max-w-[1440px] px-5 py-8 md:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm text-stone-500">Customer follow-up</p><div className="mt-1 flex flex-wrap items-center gap-3"><h1 className="text-3xl font-bold">Inquiries</h1><span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">4h response target</span></div></div><MarkVisibleContacted ids={visibleNewIds} /></div>

      <section aria-label="Inquiry response summary" className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{cards.map(card => <article key={card.label} className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm"><p className="text-xs font-semibold text-stone-500">{card.label}</p><p className="mt-2 text-2xl font-bold text-stone-900">{card.value}</p><p className="mt-1 text-xs text-stone-500">{card.detail}</p></article>)}</section>

      <form action="/inquiries" method="get" className="mt-6 grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-[minmax(240px,2fr)_minmax(140px,1fr)_minmax(140px,1fr)_minmax(200px,1fr)_auto_auto]">
        <label className="grid gap-1 text-sm font-semibold">Search<input name="search" defaultValue={search} placeholder="ID, name, email or phone" className="min-h-10 rounded-lg border border-stone-300 px-3 font-normal" /></label>
        <label className="grid gap-1 text-sm font-semibold">From<input name="dateFrom" type="date" defaultValue={dateFrom} className="min-h-10 rounded-lg border border-stone-300 px-3 font-normal" /></label>
        <label className="grid gap-1 text-sm font-semibold">To<input name="dateTo" type="date" defaultValue={dateTo} className="min-h-10 rounded-lg border border-stone-300 px-3 font-normal" /></label>
        <label className="grid gap-1 text-sm font-semibold">Status<select name="status" defaultValue={status ?? ''} className="min-h-10 rounded-lg border border-stone-300 bg-white px-3 font-normal"><option value="">All statuses</option>{inquiryStatuses.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
        <button className="self-end rounded-full bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white">Apply</button><Link href="/inquiries" className="self-end rounded-full border border-stone-300 px-5 py-2.5 text-center text-sm font-semibold">Clear</Link>
      </form>

      <nav aria-label="Inquiry status tabs" className="mt-5 flex gap-2 overflow-x-auto pb-1">{[{ label: 'All', value: undefined, count: inquiryStatuses.reduce((total, key) => total + overview.counts[key], 0) }, ...inquiryStatuses.map(key => ({ label: key, value: key, count: overview.counts[key] }))].map(tab => <Link key={tab.label} href={tabHref(tab.value)} aria-current={status === tab.value ? 'page' : undefined} className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${status === tab.value ? 'border-stone-900 bg-stone-900 text-white' : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'}`}>{tab.label}<span className={status === tab.value ? 'text-white/70' : 'text-stone-400'}>{tab.count}</span></Link>)}</nav>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-sm text-stone-600"><p>Showing {result.inquiries.length} of {result.totalCount} inquiries</p><p>Page {result.page} of {result.pageCount} · 25 per page</p></div>
      <div className="mt-2 overflow-x-auto rounded-2xl border border-stone-200 bg-white shadow-sm">
        <table className="w-full min-w-[1120px] text-left text-sm"><thead className="bg-stone-50 text-[11px] uppercase tracking-wide text-stone-500"><tr><th className="px-4 py-3">Inquiry</th><th className="px-4 py-3">Customer</th><th className="px-4 py-3">Contact</th><th className="px-4 py-3">Received</th><th className="px-4 py-3">Items</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Details</th></tr></thead>
          <tbody>{result.inquiries.length ? result.inquiries.map(inquiry => { const timing = getInquiryResponseLabel(inquiry.createdAt, inquiry.firstContactedAt, inquiry.status); return <tr key={inquiry.id} className="border-t border-stone-100 align-top"><td className="px-4 py-3"><div className="flex items-center gap-2 font-bold"><span>{inquiry.inquiryNumber}</span><CopyInquiryNumber value={inquiry.inquiryNumber} /></div><span className="mt-1 block text-xs text-stone-500">{inquiry.inquiryType === 'single' ? 'Single product' : 'Inquiry list'}</span></td><td className="px-4 py-3"><div className="flex items-center gap-2.5"><span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-stone-100 text-xs font-bold text-stone-700">{initials(inquiry.customerName)}</span><span className="min-w-0"><span className="block font-semibold">{inquiry.customerName}</span>{inquiry.repeatCustomer && <span className="mt-1 inline-block rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-semibold text-violet-800">Repeat customer</span>}</span></div></td><td className="px-4 py-3"><a href={`mailto:${inquiry.customerEmail}`} className="block max-w-52 truncate hover:underline">{inquiry.customerEmail}</a><a href={`tel:${inquiry.contactNumber.replace(/[^\d+]/g, '')}`} className="mt-1 block text-xs text-stone-500 hover:underline">{inquiry.contactNumber}</a></td><td className="px-4 py-3"><time dateTime={new Date(inquiry.createdAt).toISOString()}>{dateLabel(inquiry.createdAt)}</time><span className={`mt-1 block text-xs font-semibold ${timing === 'Overdue' ? 'text-rose-700' : 'text-stone-500'}`}>{timing}</span></td><td className="px-4 py-3">{inquiry.itemCount}</td><td className="px-4 py-3"><span className="inline-flex rounded-full bg-stone-100 px-3 py-1 text-xs font-semibold">{inquiry.status}</span></td><td className="px-4 py-3"><InquiryStatusAction inquiryId={inquiry.id} status={inquiry.status} /></td><td className="px-4 py-3"><Link href={`/inquiries/${inquiry.id}`} className="whitespace-nowrap font-semibold text-[#9b5530] underline">Open details</Link></td></tr>; }) : <tr><td colSpan={8} className="p-10 text-center text-stone-500">No inquiries match these filters.</td></tr>}</tbody>
        </table>
      </div>
      <nav aria-label="Inquiry pages" className="mt-5 flex items-center justify-end gap-2 text-sm"><span className="mr-auto text-stone-500">Page {result.page} of {result.pageCount}</span>{result.page > 1 ? <Link href={pageHref(result.page - 1)} className="rounded-lg border border-stone-300 px-4 py-2 font-semibold">Previous</Link> : <span className="rounded-lg border border-stone-200 px-4 py-2 text-stone-400">Previous</span>}{result.page < result.pageCount ? <Link href={pageHref(result.page + 1)} className="rounded-lg border border-stone-300 px-4 py-2 font-semibold">Next</Link> : <span className="rounded-lg border border-stone-200 px-4 py-2 text-stone-400">Next</span>}</nav>
    </main>
  </>;
}

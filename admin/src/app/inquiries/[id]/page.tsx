import Link from 'next/link';
import Image from 'next/image';
import { notFound, redirect } from 'next/navigation';
import AdminHeader from '@/components/AdminHeader';
import InquiryWorkflowForm from '@/components/InquiryWorkflowForm';
import { currentAdmin } from '@/lib/auth';
import { getInquiryDetail } from '@/lib/inquiries';
import { getInquiryResponseLabel } from '@/lib/inquiry-time';

const dateLabel = (value: Date | string) => new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'short' });

export default async function InquiryDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await currentAdmin();
  if (!admin) redirect('/login');
  const { id: rawId } = await params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const inquiry = await getInquiryDetail(id);
  if (!inquiry) notFound();
  const phoneHref = inquiry.contactNumber.replace(/[^\d+]/g, '');
  const emailSubject = encodeURIComponent(`Re: ${inquiry.inquiryNumber}`);

  return <>
    <AdminHeader username={admin.username} active="inquiries" />
    <main className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8">
      <Link href="/inquiries" className="text-sm font-semibold text-stone-600 hover:underline">← Inquiries</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm text-stone-500">Received {dateLabel(inquiry.createdAt)}</p><p className="mt-1 text-sm font-semibold text-stone-600">{getInquiryResponseLabel(inquiry.createdAt, inquiry.firstContactedAt, inquiry.status)}</p><h1 className="mt-1 text-3xl font-bold">{inquiry.inquiryNumber}</h1><p className="mt-1 text-sm text-stone-500">{inquiry.inquiryType === 'single' ? 'Single product inquiry' : 'Inquiry list'}</p></div><div className="flex gap-2"><a href={`mailto:${inquiry.customerEmail}?subject=${emailSubject}`} className="rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold">Reply by email</a><a href={`tel:${phoneHref}`} className="rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold">Call</a></div></div>
      <div className="mt-6 grid items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(300px,0.8fr)]">
        <div className="grid gap-5">
          <section className="rounded-2xl border border-stone-200 bg-white p-5"><h2 className="text-lg font-bold">Customer</h2><dl className="mt-3 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-stone-500">Name</dt><dd className="font-semibold">{inquiry.customerName}</dd></div><div><dt className="text-stone-500">Email</dt><dd><a className="font-semibold hover:underline" href={`mailto:${inquiry.customerEmail}`}>{inquiry.customerEmail}</a></dd></div><div><dt className="text-stone-500">Phone</dt><dd><a className="font-semibold hover:underline" href={`tel:${phoneHref}`}>{inquiry.contactNumber}</a></dd></div><div><dt className="text-stone-500">Status</dt><dd className="font-semibold">{inquiry.status}</dd></div></dl>{inquiry.comments && <div className="mt-4 border-t border-stone-200 pt-4"><h3 className="text-sm font-semibold">Customer comments</h3><p className="mt-1 whitespace-pre-wrap text-sm text-stone-700">{inquiry.comments}</p></div>}</section>
          <section className="rounded-2xl border border-stone-200 bg-white p-5"><h2 className="text-lg font-bold">Items ({inquiry.items.length})</h2>{inquiry.items.length ? <ul className="mt-3 divide-y divide-stone-100">{inquiry.items.map(item => <li key={item.id} className="flex items-center gap-3 py-3">{item.imageRef && <Image src={item.imageRef} alt="" width={64} height={64} unoptimized className="h-16 w-16 rounded-lg bg-stone-100 object-cover" />}<div className="min-w-0 flex-1"><p className="font-semibold">{item.title ?? `Product #${item.productId}`}</p>{item.sku && <p className="text-xs text-stone-500">{item.sku}</p>}</div><span className="text-sm text-stone-600">Qty {item.quantity}</span></li>)}</ul> : <p className="mt-3 text-sm text-stone-500">No items are attached to this inquiry.</p>}</section>
        </div>
        <InquiryWorkflowForm inquiryId={inquiry.id} initialStatus={inquiry.status} initialNotes={inquiry.privateNotes ?? ''} />
      </div>
    </main>
  </>;
}

import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Suspense } from 'react';
import { currentCustomer } from '@/lib/customer-auth';
import { getPool } from '@/lib/db';
import LogoutButton from '@/components/customer/LogoutButton';
import CustomerSessionGuard from '@/components/customer/CustomerSessionGuard';
export const instant = false;
export const metadata: Metadata = { title: 'My Account | Timber & Loom' };
async function AccountContent() {
  const customer = await currentCustomer(); if (!customer) redirect('/login');
  const pool = await getPool();
  const result = pool ? await pool.request().input('customerId', customer.id).query('SELECT id,inquiryNumber,inquiryType,createdAt FROM dbo.Inquiries WHERE customerId=@customerId ORDER BY createdAt DESC') : { recordset: [] };
  const inquiries = result.recordset as Array<{ id: number; inquiryNumber: string; inquiryType: string; createdAt: Date }>;
  return <CustomerSessionGuard customerId={customer.id}><main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 md:px-6 md:py-14"><div className="flex flex-wrap items-start justify-between gap-4"><div><h1 className="text-3xl font-bold text-brand-walnut">My Account</h1><p className="mt-2 text-brand-sage">Your profile, wishlist and inquiries.</p></div><LogoutButton /></div>
    <section className="mt-8 rounded-2xl border border-brand-border bg-white p-6"><h2 className="text-xl font-bold text-brand-walnut">Profile</h2><dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2"><div><dt className="text-brand-sage">Name</dt><dd className="font-medium text-brand-walnut">{customer.name}</dd></div><div><dt className="text-brand-sage">Email</dt><dd className="font-medium text-brand-walnut">{customer.email}</dd></div><div><dt className="text-brand-sage">Contact number</dt><dd className="font-medium text-brand-walnut">{customer.contactNumber}</dd></div></dl><Link href="/wishlist" className="mt-5 inline-flex h-10 items-center rounded-full bg-brand-accent px-5 text-sm font-semibold text-white hover:bg-brand-walnut">View wishlist</Link></section>
    <section className="mt-8"><h2 className="text-xl font-bold text-brand-walnut">Past inquiries</h2>{inquiries.length ? <ul className="mt-4 divide-y divide-brand-border rounded-2xl border border-brand-border bg-white px-5">{inquiries.map(item => <li key={item.id} className="flex flex-wrap justify-between gap-2 py-4 text-sm"><span className="font-semibold text-brand-walnut">{item.inquiryNumber}</span><span className="text-brand-sage">{item.inquiryType === 'single' ? 'Product inquiry' : 'Multiple products'} · {new Date(item.createdAt).toLocaleDateString('en-IN')}</span></li>)}</ul> : <p className="mt-3 text-sm text-brand-sage">You have no saved inquiries yet.</p>}</section>
  </main></CustomerSessionGuard>;
}

export default function AccountPage() {
  return <Suspense fallback={<main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 md:px-6 md:py-14"><p role="status" className="text-brand-sage">Loading your account…</p></main>}><AccountContent /></Suspense>;
}

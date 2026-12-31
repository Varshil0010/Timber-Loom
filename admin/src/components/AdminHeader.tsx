'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function AdminHeader({ username, active = 'home' }: { username: string; active?: 'home' | 'products' | 'categories' | 'inventory' | 'inquiries' | 'analytics' }) {
  const router = useRouter();
  async function signOut() {
    await fetch('/api/logout', { method: 'POST' }); router.push('/login'); router.refresh();
  }
  const nav = [
    { label: 'Home', href: '/', key: 'home' },
    { label: 'Categories', href: '/categories', key: 'categories' },
    { label: 'Inventory', href: '/inventory', key: 'inventory' },
    { label: 'Inquiries', href: '/inquiries', key: 'inquiries' },
    { label: 'Analytics', href: '/analytics', key: 'analytics' },
  ];
  return <header className="border-b border-stone-200 bg-white px-5 py-3 md:px-8">
    <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-4">
      <Link href="/" aria-label="Timber & Loom Admin home" className="flex items-center gap-2.5 text-base font-bold"><Image src="/timber-loom-mark.svg" alt="Timber & Loom logo" width={36} height={36} className="h-9 w-9 shrink-0" />Timber &amp; Loom <span className="font-normal text-stone-500">Admin</span></Link>
      <nav aria-label="Admin" className="order-3 flex w-full flex-wrap items-center gap-1 md:order-none md:ml-4 md:w-auto">
        {nav.map(item => <Link key={item.key} href={item.href} aria-current={active === item.key ? 'page' : undefined} className={`rounded-full px-4 py-2 text-sm font-semibold ${active === item.key ? 'bg-stone-100 text-stone-900' : 'text-stone-600 hover:bg-stone-50'}`}>{item.label}</Link>)}
      </nav>
      <div className="ml-auto flex items-center gap-3 text-sm"><span className="text-stone-600">{username}</span><button type="button" onClick={signOut} className="rounded-full border border-stone-300 px-4 py-2 font-semibold">Sign out</button></div>
    </div>
  </header>;
}

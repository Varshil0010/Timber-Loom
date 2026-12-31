import { redirect } from 'next/navigation';
import Image from 'next/image';
import { currentAdmin } from '@/lib/auth';
import LoginForm from '@/components/LoginForm';

export default async function LoginPage() {
  if (await currentAdmin()) redirect('/');
  return <main className="mx-auto mt-16 w-full max-w-md rounded-2xl border border-stone-200 bg-white p-7 shadow-sm"><div className="mb-5 flex justify-center"><Image src="/timber-loom-mark.svg" alt="Timber & Loom logo" width={64} height={64} className="h-16 w-16 shrink-0" /></div><p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-800">Timber &amp; Loom</p><h1 className="mt-2 text-2xl font-bold">Admin sign in</h1><p className="mt-2 text-sm text-stone-600">Use your administrator account to manage the catalog.</p><LoginForm /></main>;
}

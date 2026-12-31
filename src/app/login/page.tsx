import type { Metadata } from 'next';
import AuthForm from '@/components/customer/AuthForm';
export const metadata: Metadata = { title: 'Log in | Timber & Loom' };
export default function LoginPage() { return <main className="mx-auto w-full max-w-lg flex-1 px-4 py-12 md:px-6"><section className="rounded-2xl border border-brand-border bg-white p-6 shadow-sm sm:p-8"><h1 className="text-3xl font-bold text-brand-walnut">Welcome back</h1><p className="mt-2 text-sm text-brand-sage">Log in to your Timber & Loom account.</p><AuthForm mode="login" /></section></main>; }

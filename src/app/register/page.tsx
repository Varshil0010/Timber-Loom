import type { Metadata } from 'next';
import AuthForm from '@/components/customer/AuthForm';
export const metadata: Metadata = { title: 'Create account | Timber & Loom' };
export default function RegisterPage() { return <main className="mx-auto w-full max-w-lg flex-1 px-4 py-12 md:px-6"><section className="rounded-2xl border border-brand-border bg-white p-6 shadow-sm sm:p-8"><h1 className="text-3xl font-bold text-brand-walnut">Create your account</h1><p className="mt-2 text-sm text-brand-sage">Save your wishlist and keep your inquiries together.</p><AuthForm mode="register" /></section></main>; }

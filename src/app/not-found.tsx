import Link from 'next/link';

export const instant = false;

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center px-4 py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-sage">404</p>
      <h1 className="mt-3 text-3xl font-bold text-brand-walnut">We couldn’t find that page</h1>
      <p className="mt-3 text-brand-walnut/75">The page may have moved, or the link may be out of date.</p>
      <Link href="/" className="mt-7 inline-flex h-11 items-center rounded-full bg-brand-accent px-6 font-semibold text-white hover:bg-brand-walnut">Back to home</Link>
    </main>
  );
}

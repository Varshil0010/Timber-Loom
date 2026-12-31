import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Timber & Loom Admin',
  icons: { icon: '/timber-loom-mark.svg' },
  robots: { index: false, follow: false },
};
export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}

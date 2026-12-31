'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { trackStoreAnalyticsEvent } from '@/lib/store-analytics';

export default function CategoryAnalyticsLink({ href, slug, className, children }: { href: string; slug: string; className: string; children: ReactNode }) {
  return <Link href={href} className={className} onClick={() => trackStoreAnalyticsEvent({ type: 'category-click', categorySlug: slug })}>{children}</Link>;
}

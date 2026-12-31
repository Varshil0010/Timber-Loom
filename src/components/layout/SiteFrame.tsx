'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import Header from '@/components/layout/Header';
import type { NavItem } from '@/lib/types';

export default function SiteFrame({ navItems, children }: { navItems: NavItem[]; children: ReactNode }) {
  const home = usePathname() === '/';
  return <>
    <div className={home ? 'mx-3 mt-3 overflow-visible rounded-[2rem] border border-brand-border bg-brand-cream px-2 pb-3 sm:mx-5 sm:mt-5 sm:px-4 sm:pb-4' : ''}>
      <Header navItems={navItems} />
      {children}
    </div>
  </>;
}

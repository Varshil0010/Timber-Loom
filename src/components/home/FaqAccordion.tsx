'use client';

/**
 * FaqAccordion — 6–8 questions with one panel open at a time (plan §4.16).
 * Each trigger is a <button aria-expanded> paired with the panel id.
 */
import { useState } from 'react';

import type { FaqItem } from '@/lib/types';

export default function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<number | null>(items[0]?.id ?? null);

  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 md:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-sage">
        Good to Know
      </p>
      <h2 className="mt-1 text-2xl font-bold text-brand-walnut md:text-3xl">
        Frequently Asked Questions
      </h2>

      <ul className="mx-auto mt-6 flex max-w-3xl flex-col gap-3">
        {items.map(item => {
          const open = openId === item.id;
          return (
            <li key={item.id} className="rounded-xl border border-brand-border bg-white">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`faq-panel-${item.id}`}
                id={`faq-trigger-${item.id}`}
                onClick={() => setOpenId(open ? null : item.id)}
                className="flex min-h-11 w-full items-center justify-between gap-4 px-5 py-3 text-left text-sm font-semibold text-brand-walnut"
              >
                {item.question}
                <svg
                  width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2.5" strokeLinecap="round" aria-hidden="true"
                  className={`shrink-0 transition-transform motion-reduce:transition-none ${open ? 'rotate-45' : ''}`}
                >
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </button>
              <div
                id={`faq-panel-${item.id}`}
                role="region"
                aria-labelledby={`faq-trigger-${item.id}`}
                hidden={!open}
                className="px-5 pb-4 text-sm leading-relaxed text-brand-walnut/80"
              >
                {item.answer}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

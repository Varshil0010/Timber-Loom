/**
 * ServiceBadges — icon + heading + short description row above the footer
 * (plan §4.15). Content comes from site.json (serviceBadges).
 */
import siteData from '@/data/site.json';
import type { SiteConfig } from '@/lib/types';

const site = siteData as SiteConfig;

export default function ServiceBadges() {
  return (
    <section aria-label="Our services" className="border-y border-brand-border bg-brand-cream">
      <ul className="mx-auto grid max-w-[1440px] gap-6 px-4 py-10 sm:grid-cols-2 md:px-6 xl:grid-cols-4">
        {site.serviceBadges.map(b => (
          <li key={b.heading} className="flex items-start gap-3">
            <span aria-hidden="true" className="text-2xl leading-none">
              {b.icon}
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-bold text-brand-walnut">{b.heading}</span>
              <span className="text-xs text-brand-sage">{b.body}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

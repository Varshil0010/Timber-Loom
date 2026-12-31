/**
 * TrustBadges — icon + label row. Used inside the dark seasonal-sale panel;
 * reads its content from site.json (trustBadges) and adapts to a dark
 * background via the tone prop.
 */
import siteData from '@/data/site.json';
import type { SiteConfig } from '@/lib/types';

const site = siteData as SiteConfig;

export default function TrustBadges({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const text = tone === 'dark' ? 'text-black' : 'text-brand-walnut/80';

  return (
    <ul className={`flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium md:text-sm ${text}`}>
      {site.trustBadges.map(b => (
        <li key={b.heading} className="flex items-center gap-2">
          <span aria-hidden="true">{b.icon}</span>
          <span>{b.heading}</span>
        </li>
      ))}
    </ul>
  );
}

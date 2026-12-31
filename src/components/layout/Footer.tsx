/**
 * Footer — brand blurb, social icons, link columns, newsletter, payment
 * badges and copyright. All copy comes from src/data/site.json.
 */
import siteData from '@/data/site.json';
import NewsletterForm from '@/components/layout/NewsletterForm';
import type { SiteConfig } from '@/lib/types';

const site = siteData as SiteConfig;

function SocialIcon({ label }: { label: string }) {
  const common = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;
  switch (label) {
    case 'Instagram':
      return (
        <svg {...common}>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.2" cy="6.8" r="0.6" fill="currentColor" />
        </svg>
      );
    case 'Facebook':
      return (
        <svg {...common}>
          <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v6h4v-6h3l1-4h-4V9a1 1 0 0 1 1-1Z" />
        </svg>
      );
    case 'Pinterest':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M10 20l2-8m-1-1a3 3 0 1 1 4-3" />
        </svg>
      );
    default: // YouTube and any future label
      return (
        <svg {...common}>
          <rect x="3" y="6" width="18" height="12" rx="4" />
          <path d="m10 9.5 6 2.5-6 2.5Z" fill="currentColor" />
        </svg>
      );
  }
}

function PaymentMark({ method }: { method: string }) {
  const label = method === 'Mastercard' ? 'Mastercard' : method;

  return (
    <svg role="img" aria-label={label} viewBox="0 0 92 36" className="h-8 w-[76px] rounded bg-white px-1.5 py-1">
      {method === 'Mastercard' ? (
        <>
          <circle cx="39" cy="18" r="10" fill="#EB001B" />
          <circle cx="53" cy="18" r="10" fill="#F79E1B" fillOpacity="0.95" />
        </>
      ) : method === 'Apple Pay' ? (
        <>
          <path d="M23 11c1-2 3-3 5-3 0 2-1 4-3 5" fill="#111" />
          <path d="M28 14c-2-2-5-1-6 0-2-1-4 0-5 2-2 4 2 10 4 10 1 0 2-1 3-1s2 1 3 1c2 0 4-3 4-5-3-1-4-4-3-7Z" fill="#111" />
          <text x="37" y="23" fill="#111" fontSize="12" fontWeight="600">Pay</text>
        </>
      ) : (
        <text x="46" y="23" textAnchor="middle" fill="#3E2F23" fontSize="12" fontWeight="700">
          {method}
        </text>
      )}
    </svg>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-brand-border bg-brand-cream text-brand-walnut">
      <div className="mx-auto grid max-w-[1440px] gap-10 px-4 py-12 md:grid-cols-2 md:px-6 xl:grid-cols-6">
        {/* Brand blurb + socials */}
        <div className="flex flex-col gap-4 xl:col-span-2">
          <p className="text-lg font-bold">Timber &amp; Loom</p>
          <p className="max-w-sm text-sm leading-relaxed text-brand-walnut/70">{site.footerBlurb}</p>
          <ul className="flex items-center gap-2">
            {site.socialLinks.map(s => (
              <li key={s.label}>
                <a
                  href={s.href}
                  aria-label={s.label}
                  className="flex h-11 w-11 items-center justify-center rounded-full text-brand-walnut/75 hover:bg-white hover:text-brand-walnut"
                >
                  <SocialIcon label={s.label} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Link columns */}
        {site.footerColumns.map(col => (
          <nav key={col.heading} aria-label={col.heading}>
            <h3 className="text-sm font-bold uppercase tracking-wide">{col.heading}</h3>
            <ul className="mt-4 flex flex-col gap-2">
              {col.links.map(link => (
                <li key={link.label}>
                  <a href={link.href} className="text-sm text-brand-walnut/70 hover:text-brand-accent">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        {/* Newsletter */}
        <div className="xl:col-span-1">
          <h3 className="text-sm font-bold uppercase tracking-wide">Newsletter</h3>
          <div className="mt-4">
            <NewsletterForm placeholder={site.newsletter.placeholder} note={site.newsletter.note} />
          </div>
        </div>
      </div>

      {/* Payment badges + copyright */}
      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-4 px-4 py-6 md:flex-row md:justify-between md:px-6">
          <ul className="flex flex-wrap items-center justify-center gap-2">
            {site.paymentMethods.map(method => (
              <li key={method}>
                <PaymentMark method={method} />
              </li>
            ))}
          </ul>
          <p className="text-xs text-brand-walnut/60">
            © {site.copyrightYear} {site.copyrightName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

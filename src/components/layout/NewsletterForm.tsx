'use client';

/**
 * NewsletterForm — demo-only footer signup form.
 * Submit is prevented; nothing is stored or sent anywhere.
 */
export default function NewsletterForm({
  placeholder,
  note,
}: {
  placeholder: string;
  note: string;
}) {
  return (
    <form className="flex flex-col gap-2" onSubmit={(e) => e.preventDefault()}>
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        name="email"
        placeholder={placeholder}
        autoComplete="email"
        className="h-11 w-full rounded-full border border-brand-border bg-white px-4 text-sm text-brand-walnut placeholder:text-brand-sage/70"
      />
      <button
        type="submit"
        className="h-11 w-full rounded-full bg-brand-accent text-sm font-semibold text-white transition-colors hover:bg-brand-walnut"
      >
        Subscribe
      </button>
      <p className="text-xs text-brand-sage">{note}</p>
    </form>
  );
}

/**
 * BlogCards — three blog preview cards (plan §4.14): image, category tag,
 * date, title, excerpt and a "Read More" link. Content comes from
 * src/data/blogs.json; dates are formatted with the en-IN helper.
 */
import blogsData from '@/data/blogs.json';
import { formatDate } from '@/lib/format';
import type { BlogCard } from '@/lib/types';

const blogs = blogsData as BlogCard[];

export default function BlogCards() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 pb-12 md:px-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-sage">
        From the Journal
      </p>
      <h2 className="mt-1 text-2xl font-bold text-brand-walnut md:text-3xl">Ideas &amp; Inspiration</h2>

      <ul className="mt-6 grid gap-4 md:grid-cols-3 md:gap-6">
        {blogs.map(post => (
          <li key={post.id}>
            <article className="flex h-full flex-col overflow-hidden rounded-xl border border-brand-border bg-white">
              <img
                src={post.image}
                alt={post.imageAlt}
                loading="lazy"
                className="h-40 w-full object-cover"
              />
              <div className="flex flex-1 flex-col gap-2 p-5">
                <p className="flex items-center gap-2 text-xs text-brand-sage">
                  <span className="rounded-full bg-brand-cream px-2.5 py-1 font-semibold text-brand-walnut">
                    {post.category}
                  </span>
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                </p>
                <h3 className="text-base font-bold leading-snug text-brand-walnut">
                  <a href={post.href} className="hover:text-brand-accent">
                    {post.title}
                  </a>
                </h3>
                <p className="flex-1 text-sm leading-relaxed text-brand-walnut/80">{post.excerpt}</p>
                <a
                  href={post.href}
                  className="mt-1 text-sm font-semibold text-brand-accent underline-offset-4 hover:underline"
                >
                  Read More →
                </a>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}

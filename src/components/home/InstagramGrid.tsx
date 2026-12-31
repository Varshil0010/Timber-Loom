/**
 * InstagramGrid — 8 image tiles linking to '#' (plan §4.14).
 * Tile images/alts come from src/data/instagram.json; the handle label
 * comes from site.json.
 */
import instagramData from '@/data/instagram.json';
import siteData from '@/data/site.json';
import type { InstagramTile, SiteConfig } from '@/lib/types';

const tiles = instagramData as InstagramTile[];
const site = siteData as SiteConfig;

export default function InstagramGrid() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-12 md:px-6">
      <div className="flex flex-col items-center gap-1 text-center">
        <h2 className="text-2xl font-bold text-brand-walnut md:text-3xl">Follow Along</h2>
        <p className="text-sm text-brand-sage">{site.instagramHandle}</p>
      </div>

      <ul className="mt-6 grid grid-cols-4 gap-2 md:grid-cols-8 md:gap-3">
        {tiles.map(tile => (
          <li key={tile.id}>
            <a
              href={tile.href}
              aria-label={`Instagram post: ${tile.imageAlt}`}
              className="group relative block overflow-hidden rounded-lg border border-brand-border"
            >
              <img
                src={tile.image}
                alt=""
                loading="lazy"
                className="aspect-square w-full object-cover transition-transform group-hover:scale-105 motion-reduce:transition-none"
              />
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

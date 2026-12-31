'use client';

import type { CategoryTile } from '@/lib/types';
import { trackStoreAnalyticsEvent } from '@/lib/store-analytics';

const categoryOrder = ['Living Room', 'Dining & Kitchen', 'Office', 'Outdoor', 'Entryway', 'Decor', 'Mirrors', 'Lighting'] as const;
const photoTerms: Record<(typeof categoryOrder)[number], string[]> = {
  'Living Room': ['living', 'room'],
  'Dining & Kitchen': ['dining', 'kitchen'],
  Office: ['office'],
  Outdoor: ['outdoor', 'patio'],
  Entryway: ['entryway', 'entry'],
  Decor: ['decor', 'décor'],
  Mirrors: ['mirror'],
  Lighting: ['lighting', 'light'],
};

function imageMatchesCategory(tile: CategoryTile) {
  const description = `${tile.imageAlt} ${tile.image}`.toLocaleLowerCase();
  return photoTerms[tile.name as (typeof categoryOrder)[number]]?.some(term => description.includes(term)) ?? false;
}

export default function CategoryTiles({ tiles }: { tiles: CategoryTile[] }) {
  const displayed = categoryOrder.flatMap(name => {
    const tile = tiles.find(item => item.name === name);
    return tile && imageMatchesCategory(tile) ? [tile] : [];
  });
  const listed = categoryOrder.filter(name => !displayed.some(tile => tile.name === name));

  return <section id="top-categories" className="mx-auto w-full max-w-[1440px] px-4 py-12 md:px-6 md:py-16">
    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-sage">Shop by Room</p>
    <h2 className="mt-1 text-2xl font-bold text-brand-walnut md:text-3xl">Top Categories</h2>

    <ul className="category-mosaic mt-6">
      {displayed.map(tile => {
        const slug = tile.href.split('/').filter(Boolean).at(-1) ?? '';
        return <li key={tile.name} className={`category-mosaic-tile category-mosaic-area-${slug}`}>
          <a href={tile.href} onClick={() => trackStoreAnalyticsEvent({ type: 'category-click', categorySlug: tile.href.split('/').filter(Boolean).at(-1) ?? '' })} className="category-mosaic-link group">
            <img src={tile.name === 'Living Room' ? '/images/categories/living-room2.jpg' : tile.name === 'Lighting' ? '/images/categories/lighting2.jpg' : tile.image} alt={tile.imageAlt} loading="lazy" className="category-mosaic-image" />
            <span className="category-mosaic-shade" aria-hidden="true" />
            <span className="category-mosaic-name">{tile.name}</span>
          </a>
        </li>;
      })}
    </ul>
    {listed.length > 0 && <p className="mt-4 text-sm text-brand-sage">Categories without a matching photo: {listed.join(', ')}</p>}
  </section>;
}

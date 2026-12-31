'use client';

import { useRouter } from 'next/navigation';

interface CollectionSortProps {
  slug?: string;
  basePath?: string;
  sort: string;
  availability: string;
  minPrice?: number;
  maxPrice?: number;
  productType: string;
  brand: string;
  color: string;
}

export default function CollectionSort(props: CollectionSortProps) {
  const router = useRouter();

  function changeSort(sort: string) {
    const query = new URLSearchParams();
    if (props.availability !== 'all') query.set('availability', props.availability);
    if (props.minPrice !== undefined) query.set('minPrice', String(props.minPrice));
    if (props.maxPrice !== undefined) query.set('maxPrice', String(props.maxPrice));
    if (props.productType) query.set('productType', props.productType);
    if (props.brand) query.set('brand', props.brand);
    if (props.color) query.set('color', props.color);
    query.set('sort', sort);
    query.set('page', '1');
    const basePath = props.basePath ?? `/collections/${props.slug ?? ''}`;
    router.push(`${basePath}?${query.toString()}`);
  }

  return <div className="flex items-center gap-2">
    <label htmlFor="collection-sort" className="text-sm font-medium text-brand-walnut">Sort by</label>
    <select id="collection-sort" value={props.sort} onChange={event => changeSort(event.currentTarget.value)} className="h-10 rounded-lg border border-brand-border bg-white px-3 text-sm text-brand-walnut focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-accent">
      <option value="featured">Featured</option><option value="newest">Newest</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="name-asc">Name: A to Z</option>
    </select>
  </div>;
}

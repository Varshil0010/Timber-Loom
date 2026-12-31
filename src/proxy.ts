import { NextResponse, type NextRequest } from 'next/server';

import categories from '@/data/categories.json';

const collectionSlugs = new Set(
  categories.flatMap(category => [
    category.slug,
    ...category.columns.flatMap(column => column.items.map(item => item.slug)),
  ])
);

export function proxy(request: NextRequest) {
  const slug = request.nextUrl.pathname.split('/')[2];
  if (slug && collectionSlugs.has(slug)) return NextResponse.next();

  return new Response(
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Collection not found | Timber &amp; Loom</title></head><body style="margin:0;background:#FAF7F2;color:#3E2F23;font:16px system-ui,sans-serif"><main style="max-width:42rem;margin:15vh auto;padding:2rem;text-align:center"><h1 style="font-size:2rem">Collection not found</h1><p>We could not find that collection.</p><a style="color:#C0622E" href="/">Return to Timber &amp; Loom</a></main></body></html>',
    { status: 404, headers: { 'content-type': 'text/html; charset=utf-8' } }
  );
}

export const config = {
  matcher: '/collections/:slug',
};

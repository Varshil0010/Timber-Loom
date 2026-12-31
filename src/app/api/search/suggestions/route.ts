import { getSearchSuggestions } from '@/lib/queries/search';

export async function GET(request: Request) {
  const term = new URL(request.url).searchParams.get('q')?.trim() ?? '';
  if (!term) return Response.json({ categories: [], products: [] });
  const suggestions = await getSearchSuggestions(term);
  return Response.json({
    categories: suggestions.categories,
    products: suggestions.products.map(({ id, title, slug, sku, imageRef, price, salePrice }) => ({
      id, title, slug, sku, imageRef, price, salePrice,
    })),
  });
}

import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/auth';
import { sameOrigin, validProductId } from '@/lib/request-security';
import { updateProduct, type ProductInput } from '@/lib/products';
import { logEvent } from '@/lib/logger';

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  if (!await currentAdmin()) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  const { id: rawId } = await context.params; const id = validProductId(rawId);
  if (!id) return NextResponse.json({ error: 'Invalid product ID.' }, { status: 400 });
  let body: unknown; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid product data.' }, { status: 400 }); }
  const value = body as Record<string, unknown> | null;
  if (!value || typeof value.title !== 'string' || typeof value.sku !== 'string' || typeof value.imageRef !== 'string' || !Array.isArray(value.imageRefs) || !value.imageRefs.every(imageRef => typeof imageRef === 'string') || typeof value.brand !== 'string' || typeof value.color !== 'string' || typeof value.productType !== 'string' || typeof value.description !== 'string' || typeof value.price !== 'number' || !(value.salePrice === null || typeof value.salePrice === 'number') || typeof value.categoryId !== 'number' || typeof value.stock !== 'number' || typeof value.isNew !== 'boolean' || typeof value.isBestSeller !== 'boolean' || !(value.primarySubcategoryId === undefined || value.primarySubcategoryId === null || (typeof value.primarySubcategoryId === 'number' && Number.isSafeInteger(value.primarySubcategoryId))) || !Array.isArray(value.extraCategoryIds) || !value.extraCategoryIds.every(categoryId => Number.isSafeInteger(categoryId))) return NextResponse.json({ error: 'Invalid product data.' }, { status: 400 });
  try {
    await updateProduct(id, value as unknown as ProductInput);
    await logEvent('info', 'product_edited');
    return NextResponse.json({ ok: true });
  } catch (error) {
    await logEvent('error', 'product_edit_failed', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not update product.' }, { status: 400 });
  }
}

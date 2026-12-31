import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/auth';
import { sameOrigin } from '@/lib/request-security';
import { createProduct, type ProductInput } from '@/lib/products';
import { logEvent } from '@/lib/logger';

function parseProduct(body: unknown): ProductInput | null {
  if (typeof body !== 'object' || body === null) return null;
  const value = body as Record<string, unknown>;
  if (typeof value.title !== 'string' || typeof value.sku !== 'string' || typeof value.imageRef !== 'string' ||
      typeof value.brand !== 'string' || typeof value.color !== 'string' || typeof value.productType !== 'string' ||
      typeof value.description !== 'string' || typeof value.price !== 'number' ||
      !(value.salePrice === null || typeof value.salePrice === 'number') || typeof value.categoryId !== 'number' ||
      typeof value.stock !== 'number' || typeof value.isNew !== 'boolean' || typeof value.isBestSeller !== 'boolean' ||
      !(value.primarySubcategoryId === undefined || value.primarySubcategoryId === null || (typeof value.primarySubcategoryId === 'number' && Number.isSafeInteger(value.primarySubcategoryId))) ||
      !Array.isArray(value.extraCategoryIds) || !value.extraCategoryIds.every(id => Number.isSafeInteger(id)) ||
      !Array.isArray(value.imageRefs) || !value.imageRefs.every(imageRef => typeof imageRef === 'string')) return null;
  return value as unknown as ProductInput;
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  if (!await currentAdmin()) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  let body: unknown; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid product data.' }, { status: 400 }); }
  const input = parseProduct(body); if (!input) return NextResponse.json({ error: 'Invalid product data.' }, { status: 400 });
  try {
    const id = await createProduct(input);
    await logEvent('info', 'product_added');
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    await logEvent('error', 'product_add_failed', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not create product.' }, { status: 400 });
  }
}

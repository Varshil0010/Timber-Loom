import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/auth';
import { sameOrigin } from '@/lib/request-security';
import { updateInventoryStock } from '@/lib/dashboard';

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  if (!await currentAdmin()) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  const id = Number((await context.params).id);
  if (!Number.isSafeInteger(id) || id < 1) return NextResponse.json({ error: 'Invalid product ID.' }, { status: 400 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid stock value.' }, { status: 400 }); }
  const values = typeof body === 'object' && body !== null ? body as { stock?: unknown; expectedStock?: unknown } : {};
  const stock = values.stock;
  const expectedStock = values.expectedStock;
  if (typeof stock !== 'number' || !Number.isSafeInteger(stock) || stock < 0 || stock > 2_147_483_647 || typeof expectedStock !== 'number' || !Number.isSafeInteger(expectedStock) || expectedStock < 0) {
    return NextResponse.json({ error: 'Stock must be a whole number of zero or more.' }, { status: 400 });
  }
  try {
    const updated = await updateInventoryStock(id, stock, expectedStock);
    return updated ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Stock changed since this page loaded or the product no longer exists.' }, { status: 409 });
  } catch {
    return NextResponse.json({ error: 'Could not update stock.' }, { status: 500 });
  }
}

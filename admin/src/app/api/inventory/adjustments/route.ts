import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/auth';
import { sameOrigin } from '@/lib/request-security';
import { InventoryStockConflictError, saveInventoryAdjustments, type InventoryStockChange } from '@/lib/dashboard';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  if (!await currentAdmin()) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid stock adjustments.' }, { status: 400 }); }
  const changes = body && typeof body === 'object' ? (body as { changes?: unknown }).changes : undefined;
  if (!Array.isArray(changes) || changes.length < 1 || changes.length > 25 || !changes.every(change => {
    if (!change || typeof change !== 'object') return false;
    const row = change as Record<string, unknown>;
    return Number.isSafeInteger(row.id) && typeof row.id === 'number' && typeof row.expectedStock === 'number' && Number.isSafeInteger(row.expectedStock) && typeof row.stock === 'number' && Number.isSafeInteger(row.stock);
  })) return NextResponse.json({ error: 'Submit between 1 and 25 valid stock changes.' }, { status: 400 });
  try {
    await saveInventoryAdjustments(changes as InventoryStockChange[]);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof InventoryStockConflictError) return NextResponse.json({ error: 'Stock changed since this page loaded. Refresh inventory and review your adjustments before saving.', productId: error.productId }, { status: 409 });
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not save stock adjustments.' }, { status: 400 });
  }
}

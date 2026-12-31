import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/auth';
import { sameOrigin, validProductId } from '@/lib/request-security';
import { setProductActive } from '@/lib/products';
import { logEvent } from '@/lib/logger';

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  if (!await currentAdmin()) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  const id = validProductId((await context.params).id); if (!id) return NextResponse.json({ error: 'Invalid product ID.' }, { status: 400 });
  let body: unknown; try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid request.' }, { status: 400 }); }
  if (typeof body !== 'object' || body === null || !('isActive' in body) || typeof body.isActive !== 'boolean') return NextResponse.json({ error: 'Invalid visibility value.' }, { status: 400 });
  try {
    await setProductActive(id, body.isActive);
    await logEvent('info', body.isActive ? 'product_shown' : 'product_hidden');
    return NextResponse.json({ ok: true });
  } catch (error) {
    await logEvent('error', 'product_visibility_change_failed', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Could not update visibility.' }, { status: 404 });
  }
}

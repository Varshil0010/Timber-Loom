import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/auth';
import { sameOrigin } from '@/lib/request-security';
import { setCategoryHomeVisibility } from '@/lib/dashboard';

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  if (!await currentAdmin()) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  const id = Number((await context.params).id);
  if (!Number.isSafeInteger(id) || id < 1) return NextResponse.json({ error: 'Invalid category ID.' }, { status: 400 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid category setting.' }, { status: 400 }); }
  if (typeof body !== 'object' || body === null || !('showOnHome' in body) || typeof body.showOnHome !== 'boolean') {
    return NextResponse.json({ error: 'Invalid home visibility value.' }, { status: 400 });
  }
  try {
    const updated = await setCategoryHomeVisibility(id, body.showOnHome);
    return updated ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Category not found.' }, { status: 404 });
  } catch {
    return NextResponse.json({ error: 'Could not update category home visibility.' }, { status: 500 });
  }
}

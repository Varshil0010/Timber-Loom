import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/auth';
import { sameOrigin } from '@/lib/request-security';
import { markInquiriesContacted } from '@/lib/inquiries';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  if (!await currentAdmin()) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid inquiry selection.' }, { status: 400 }); }
  if (!body || typeof body !== 'object' || !Array.isArray((body as { ids?: unknown }).ids)) return NextResponse.json({ error: 'Invalid inquiry selection.' }, { status: 400 });
  const ids = (body as { ids: unknown[] }).ids;
  if (ids.length > 25 || !ids.every(id => Number.isSafeInteger(id) && Number(id) > 0)) return NextResponse.json({ error: 'Choose up to 25 visible inquiries.' }, { status: 400 });
  try { return NextResponse.json({ updated: await markInquiriesContacted(ids as number[]) }); }
  catch { return NextResponse.json({ error: 'Could not update inquiries.' }, { status: 500 }); }
}

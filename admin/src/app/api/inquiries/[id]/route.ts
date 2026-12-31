import { NextResponse } from 'next/server';
import { currentAdmin } from '@/lib/auth';
import { sameOrigin } from '@/lib/request-security';
import { saveInquiryWorkflow } from '@/lib/inquiries';
import { inquiryStatuses, type InquiryStatus } from '@/lib/inquiry-statuses';

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  if (!await currentAdmin()) return NextResponse.json({ error: 'Sign in to continue.' }, { status: 401 });
  const { id: rawId } = await context.params;
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id < 1) return NextResponse.json({ error: 'Invalid inquiry ID.' }, { status: 400 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Invalid inquiry data.' }, { status: 400 }); }
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Invalid inquiry data.' }, { status: 400 });
  const value = body as Record<string, unknown>;
  if (typeof value.status !== 'string' || !inquiryStatuses.includes(value.status as InquiryStatus) || (value.privateNotes !== undefined && (typeof value.privateNotes !== 'string' || value.privateNotes.length > 10000))) {
    return NextResponse.json({ error: 'Choose an available status and keep notes under 10,000 characters.' }, { status: 400 });
  }
  try {
    const updated = await saveInquiryWorkflow(id, value.status as InquiryStatus, value.privateNotes as string | undefined);
    return updated ? NextResponse.json({ ok: true }) : NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });
  } catch { return NextResponse.json({ error: 'Could not save inquiry updates.' }, { status: 500 }); }
}

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getPool } from '@/lib/db';
import { currentAdmin, sessionCookieName } from '@/lib/auth';
import { hashSessionToken } from '@/lib/security';
import { sameOrigin } from '@/lib/request-security';

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  await currentAdmin();
  const cookieStore = await cookies(); const token = cookieStore.get(sessionCookieName)?.value;
  if (token) await (await getPool()).request().input('tokenHash', hashSessionToken(token)).query('UPDATE dbo.AdminSessions SET revokedAt=SYSUTCDATETIME() WHERE tokenHash=@tokenHash AND revokedAt IS NULL');
  const response = NextResponse.json({ ok: true }); response.cookies.set(sessionCookieName, '', { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 0 }); return response;
}

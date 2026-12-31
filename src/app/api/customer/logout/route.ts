import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getPool } from '@/lib/db';
import { customerCookieName } from '@/lib/customer-auth';
import { hashCustomerSessionToken } from '@/lib/customer-security';

export async function POST(request: Request) {
  const origin = request.headers.get('origin'); const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try { if (!origin || !host || new URL(origin).host !== host) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 }); } catch { return NextResponse.json({ error: 'Request rejected.' }, { status: 403 }); }
  const token = (await cookies()).get(customerCookieName)?.value;
  try {
    if (token && /^[A-Za-z0-9_-]{40,50}$/.test(token)) {
      const pool = await getPool();
      if (pool) await pool.request().input('tokenHash', hashCustomerSessionToken(token)).query('UPDATE dbo.CustomerSessions SET revokedAt=SYSUTCDATETIME() WHERE tokenHash=@tokenHash AND revokedAt IS NULL');
    }
  } catch { /* Clearing the only browser copy still ends this browser session. */ }
  const response = NextResponse.json({ ok: true }, { headers: { 'Cache-Control': 'no-store, max-age=0' } }); response.cookies.set(customerCookieName, '', { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 0 }); return response;
}

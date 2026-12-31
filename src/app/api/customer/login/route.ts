import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { customerCookieName } from '@/lib/customer-auth';
import { customerThrottleKey, hashCustomerSessionToken, makeCustomerPasswordHash, newCustomerSessionToken, verifyCustomerPassword } from '@/lib/customer-security';
import { logEvent } from '@/lib/logger';

function sameOrigin(request: Request) { const origin = request.headers.get('origin'); const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host'); try { return Boolean(origin && host && new URL(origin).host === host); } catch { return false; } }
const dummyHash = makeCustomerPasswordHash(newCustomerSessionToken());

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  let body: unknown; try { body = await request.json(); } catch {
    await logEvent('warn', 'customer_login_failed', 'Invalid credentials');
    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  }
  const data = body && typeof body === 'object' ? body as Record<string, unknown> : {};
  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  const password = typeof data.password === 'string' ? data.password : '';
  if (email.length > 254 || !email || password.length > 256) {
    await logEvent('warn', 'customer_login_failed', 'Invalid credentials');
    return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
  }
  const pool = await getPool(); if (!pool) return NextResponse.json({ error: 'Account service is unavailable right now.' }, { status: 503 });
  const key = customerThrottleKey(email); const tx = pool.transaction();
  try {
    await tx.begin();
    const throttled = await tx.request().input('emailKey', key).query('SELECT failedCount,windowStartedAt,lockedUntil FROM dbo.CustomerLoginThrottle WITH (UPDLOCK,HOLDLOCK) WHERE emailKey=@emailKey');
    const prior = throttled.recordset[0] as { failedCount: number; windowStartedAt: Date; lockedUntil: Date | null } | undefined;
    if (prior?.lockedUntil && new Date(prior.lockedUntil).getTime() > Date.now()) { await tx.rollback(); await logEvent('warn', 'customer_login_failed', 'Login throttled'); return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 }); }
    const found = await tx.request().input('email', email).query('SELECT id,passwordHash FROM dbo.Customers WHERE normalizedEmail=@email');
    const customer = found.recordset[0] as { id: number; passwordHash: string } | undefined;
    const valid = await verifyCustomerPassword(password, customer?.passwordHash ?? await dummyHash);
    if (!customer || !valid) {
      const inWindow = prior && Date.now() - new Date(prior.windowStartedAt).getTime() < 15 * 60_000;
      const failedCount = inWindow ? Number(prior.failedCount) + 1 : 1; const lockedUntil = failedCount >= 5 ? new Date(Date.now() + 15 * 60_000) : null;
      await tx.request().input('emailKey', key).input('failedCount', failedCount).input('lockedUntil', lockedUntil).query(`IF EXISTS(SELECT 1 FROM dbo.CustomerLoginThrottle WHERE emailKey=@emailKey) UPDATE dbo.CustomerLoginThrottle SET failedCount=@failedCount,windowStartedAt=CASE WHEN @failedCount=1 THEN SYSUTCDATETIME() ELSE windowStartedAt END,lockedUntil=@lockedUntil,updatedAt=SYSUTCDATETIME() WHERE emailKey=@emailKey ELSE INSERT INTO dbo.CustomerLoginThrottle(emailKey,failedCount,windowStartedAt,lockedUntil) VALUES(@emailKey,@failedCount,SYSUTCDATETIME(),@lockedUntil)`);
      await tx.commit(); await logEvent('warn', 'customer_login_failed', 'Invalid credentials'); return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }
    await tx.request().input('emailKey', key).query(`IF EXISTS(SELECT 1 FROM dbo.CustomerLoginThrottle WHERE emailKey=@emailKey) UPDATE dbo.CustomerLoginThrottle SET failedCount=0,lockedUntil=NULL,windowStartedAt=SYSUTCDATETIME(),updatedAt=SYSUTCDATETIME() WHERE emailKey=@emailKey ELSE INSERT INTO dbo.CustomerLoginThrottle(emailKey,failedCount,windowStartedAt) VALUES(@emailKey,0,SYSUTCDATETIME())`);
    const token = newCustomerSessionToken(); const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    await tx.request().input('tokenHash', hashCustomerSessionToken(token)).input('customerId', Number(customer.id)).input('expiresAt', expiresAt).query('INSERT INTO dbo.CustomerSessions(tokenHash,customerId,expiresAt) VALUES(@tokenHash,@customerId,@expiresAt)');
    await tx.commit();
    const response = NextResponse.json({ ok: true }); response.cookies.set(customerCookieName, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires: expiresAt }); return response;
  } catch (error) { try { await tx.rollback(); } catch {} await logEvent('error', 'customer_login_error', error); throw error; }
}

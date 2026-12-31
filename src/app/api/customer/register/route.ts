import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { customerCookieName } from '@/lib/customer-auth';
import { customerThrottleKey, hashCustomerSessionToken, makeCustomerPasswordHash, newCustomerSessionToken } from '@/lib/customer-security';

function sameOrigin(request: Request) {
  const origin = request.headers.get('origin'); const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try { return Boolean(origin && host && new URL(origin).host === host); } catch { return false; }
}

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: 'Please review your details.' }, { status: 400 }); }
  if (!body || typeof body !== 'object') return NextResponse.json({ error: 'Please review your details.' }, { status: 400 });
  const data = body as Record<string, unknown>;
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const email = typeof data.email === 'string' ? data.email.trim() : '';
  const normalizedEmail = email.toLowerCase();
  const contactNumber = typeof data.contactNumber === 'string' ? data.contactNumber.trim() : '';
  const password = typeof data.password === 'string' ? data.password : '';
  const digits = contactNumber.replace(/\D/g, '');
  if (name.length < 2 || name.length > 120 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || !/^\+?[\d\s().-]+$/.test(contactNumber) || digits.length < 7 || digits.length > 15 || password.length < 10 || password.length > 256) {
    return NextResponse.json({ error: 'Please enter valid details and a password of at least 10 characters.' }, { status: 400 });
  }
  const pool = await getPool();
  if (!pool) return NextResponse.json({ error: 'Account service is unavailable right now.' }, { status: 503 });
  const passwordHash = await makeCustomerPasswordHash(password);
  const token = newCustomerSessionToken(); const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const tx = pool.transaction(); await tx.begin();
  try {
    const customerResult = await tx.request().input('name', name).input('email', email).input('normalizedEmail', normalizedEmail).input('contactNumber', contactNumber).input('passwordHash', passwordHash)
      .query('INSERT INTO dbo.Customers(name,email,normalizedEmail,contactNumber,passwordHash) OUTPUT INSERTED.id VALUES(@name,@email,@normalizedEmail,@contactNumber,@passwordHash)');
    const customerId = Number((customerResult.recordset[0] as { id: number }).id);
    await tx.request().input('tokenHash', hashCustomerSessionToken(token)).input('customerId', customerId).input('expiresAt', expiresAt)
      .query('INSERT INTO dbo.CustomerSessions(tokenHash,customerId,expiresAt) VALUES(@tokenHash,@customerId,@expiresAt)');
    await tx.request().input('emailKey', customerThrottleKey(normalizedEmail)).query(`IF EXISTS(SELECT 1 FROM dbo.CustomerLoginThrottle WHERE emailKey=@emailKey) UPDATE dbo.CustomerLoginThrottle SET failedCount=0,lockedUntil=NULL,windowStartedAt=SYSUTCDATETIME(),updatedAt=SYSUTCDATETIME() WHERE emailKey=@emailKey`);
    await tx.commit();
  } catch (error) {
    try { await tx.rollback(); } catch {}
    if (String(error).includes('UQ_Customers_normalizedEmail') || String(error).includes('duplicate')) return NextResponse.json({ error: 'We could not create this account. Check your details or sign in.' }, { status: 400 });
    throw error;
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(customerCookieName, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', expires: expiresAt });
  return response;
}

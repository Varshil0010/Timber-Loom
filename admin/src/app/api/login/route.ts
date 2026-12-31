import { NextResponse } from 'next/server';
import { getPool } from '@/lib/db';
import { sessionCookieName } from '@/lib/auth';
import { hashSessionToken, hashThrottleKey, newSessionToken, makePasswordHash, verifyPassword } from '@/lib/security';
import { sameOrigin } from '@/lib/request-security';
import { logEvent } from '@/lib/logger';

const dummyHashPromise = makePasswordHash(newSessionToken());
const windowMs = 15 * 60 * 1000;
const lockMs = 15 * 60 * 1000;

export async function POST(request: Request) {
  if (!sameOrigin(request)) return NextResponse.json({ error: 'Request rejected.' }, { status: 403 });
  let body: unknown;
  try { body = await request.json(); } catch {
    await logEvent('warn', 'admin_login_failed', 'Invalid credentials');
    return NextResponse.json({ error: 'Enter your username and password.' }, { status: 400 });
  }
  const username = typeof body === 'object' && body !== null && 'username' in body && typeof body.username === 'string' ? body.username.trim().toLowerCase() : '';
  const password = typeof body === 'object' && body !== null && 'password' in body && typeof body.password === 'string' ? body.password : '';
  if (!/^[a-z0-9][a-z0-9._-]{2,99}$/.test(username) || !password || password.length > 256) {
    await logEvent('warn', 'admin_login_failed', 'Invalid credentials');
    return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401 });
  }

  const pool = await getPool(); const key = hashThrottleKey(username); const tx = pool.transaction();
  try {
    await tx.begin();
    const attempt = await tx.request().input('key', key).query('SELECT failedCount,windowStartedAt,lockedUntil FROM dbo.AdminLoginThrottle WITH (UPDLOCK,HOLDLOCK) WHERE usernameKey=@key');
    const throttle = attempt.recordset[0] as { failedCount: number; windowStartedAt: Date; lockedUntil: Date | null } | undefined;
    if (throttle?.lockedUntil && new Date(throttle.lockedUntil).getTime() > Date.now()) {
      await tx.rollback();
      await logEvent('warn', 'admin_login_failed', 'Login throttled');
      return NextResponse.json({ error: 'Login is temporarily unavailable. Try again later.' }, { status: 429 });
    }

    const found = await tx.request().input('username', username).query('SELECT id,passwordHash FROM dbo.AdminUsers WHERE username=@username AND isActive=1');
    const admin = found.recordset[0] as { id: number; passwordHash: string } | undefined;
    const valid = await verifyPassword(password, admin?.passwordHash ?? await dummyHashPromise);
    if (!admin || !valid) {
      const now = Date.now(); const inWindow = throttle && now - new Date(throttle.windowStartedAt).getTime() < windowMs;
      const failedCount = inWindow ? Number(throttle.failedCount) + 1 : 1;
      const lockedUntil = failedCount >= 5 ? new Date(now + lockMs) : null;
      await tx.request().input('key', key).input('failedCount', failedCount).input('lockedUntil', lockedUntil)
        .query(`IF EXISTS(SELECT 1 FROM dbo.AdminLoginThrottle WHERE usernameKey=@key)
          UPDATE dbo.AdminLoginThrottle SET failedCount=@failedCount,windowStartedAt=CASE WHEN @failedCount=1 THEN SYSUTCDATETIME() ELSE windowStartedAt END,lockedUntil=@lockedUntil,updatedAt=SYSUTCDATETIME() WHERE usernameKey=@key;
          ELSE INSERT INTO dbo.AdminLoginThrottle(usernameKey,failedCount,windowStartedAt,lockedUntil) VALUES(@key,@failedCount,SYSUTCDATETIME(),@lockedUntil);`);
      await tx.commit();
      await logEvent('warn', 'admin_login_failed', 'Invalid credentials');
      return NextResponse.json({ error: 'Invalid username or password.' }, { status: lockedUntil ? 429 : 401 });
    }

    await tx.request().input('key', key).query(`IF EXISTS(SELECT 1 FROM dbo.AdminLoginThrottle WHERE usernameKey=@key)
      UPDATE dbo.AdminLoginThrottle SET failedCount=0,windowStartedAt=SYSUTCDATETIME(),lockedUntil=NULL,updatedAt=SYSUTCDATETIME() WHERE usernameKey=@key;
      ELSE INSERT INTO dbo.AdminLoginThrottle(usernameKey,failedCount,windowStartedAt) VALUES(@key,0,SYSUTCDATETIME());`);
    const token = newSessionToken(); const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000);
    await tx.request().input('tokenHash', hashSessionToken(token)).input('adminUserId', Number(admin.id)).input('expiresAt', expiresAt)
      .query('INSERT INTO dbo.AdminSessions(tokenHash,adminUserId,expiresAt) VALUES(@tokenHash,@adminUserId,@expiresAt)');
    await tx.commit();
    const response = NextResponse.json({ ok: true });
    response.cookies.set(sessionCookieName, token, { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/', expires: expiresAt });
    return response;
  } catch (error) { try { await tx.rollback(); } catch {} await logEvent('error', 'admin_login_error', error); throw error; }
}

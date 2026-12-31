import 'server-only';
import { cookies } from 'next/headers';
import { getPool } from '@/lib/db';
import { hashSessionToken } from '@/lib/security';

export const sessionCookieName = 'tl_admin_session';
export interface AdminIdentity { id: number; username: string }

export async function currentAdmin(): Promise<AdminIdentity | null> {
  const token = (await cookies()).get(sessionCookieName)?.value;
  if (!token) return null;
  const pool = await getPool();
  const result = await pool.request().input('tokenHash', hashSessionToken(token)).query(`
    SELECT u.id, u.username
    FROM dbo.AdminSessions s
    JOIN dbo.AdminUsers u ON u.id = s.adminUserId
    WHERE s.tokenHash = @tokenHash AND s.revokedAt IS NULL
      AND s.expiresAt > SYSUTCDATETIME() AND u.isActive = 1
  `);
  if (!result.recordset.length) return null;
  await pool.request().input('tokenHash', hashSessionToken(token)).query('UPDATE dbo.AdminSessions SET lastUsedAt = SYSUTCDATETIME() WHERE tokenHash = @tokenHash');
  return result.recordset[0] as AdminIdentity;
}

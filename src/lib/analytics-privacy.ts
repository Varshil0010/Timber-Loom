import 'server-only';
import { createHash } from 'node:crypto';
import type { ConnectionPool } from 'mssql';

const botPattern = /bot|crawler|spider|slurp|headless|lighthouse|pagespeed|wget|curl\//i;

function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (!origin || !host) return false;
  try { return new URL(origin).host === host; } catch { return false; }
}

function cookieValue(request: Request, name: string): string | null {
  const match = (request.headers.get('cookie') ?? '').split(';').map(part => part.trim()).find(part => part.startsWith(`${name}=`));
  if (!match) return null;
  try { return decodeURIComponent(match.slice(name.length + 1)); } catch { return null; }
}

export async function shouldIgnoreStoreAnalyticsRequest(request: Request, pool: ConnectionPool): Promise<boolean> {
  if (!sameOrigin(request) || botPattern.test(request.headers.get('user-agent') ?? '')) return true;
  const token = cookieValue(request, 'tl_admin_session');
  if (!token) return false;
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const admin = await pool.request().input('tokenHash', tokenHash).query(`
    SELECT TOP (1) s.id FROM dbo.AdminSessions s JOIN dbo.AdminUsers u ON u.id=s.adminUserId
    WHERE s.tokenHash=@tokenHash AND s.revokedAt IS NULL AND s.expiresAt>SYSUTCDATETIME() AND u.isActive=1
  `);
  return admin.recordset.length > 0;
}

export function isSensitiveSearchTerm(term: string): boolean {
  if (/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i.test(term)) return true;
  const phoneLike = /\+?\d[\d\s().-]{6,}\d/g;
  return [...term.matchAll(phoneLike)].some(match => (match[0].match(/\d/g) ?? []).length >= 8);
}

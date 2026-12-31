import 'server-only';
import { cookies } from 'next/headers';
import { getPool } from '@/lib/db';
import { hashCustomerSessionToken } from '@/lib/customer-security';

export const customerCookieName = 'tl_customer_session';
export interface CustomerIdentity { id: number; name: string; email: string; contactNumber: string }

export async function currentCustomer(): Promise<CustomerIdentity | null> {
  const token = (await cookies()).get(customerCookieName)?.value;
  if (!token || !/^[A-Za-z0-9_-]{40,50}$/.test(token)) return null;
  const pool = await getPool();
  if (!pool) return null;
  const tokenHash = hashCustomerSessionToken(token);
  const result = await pool.request().input('tokenHash', tokenHash).query(`
    SELECT c.id, c.name, c.email, c.contactNumber
    FROM dbo.CustomerSessions s JOIN dbo.Customers c ON c.id=s.customerId
    WHERE s.tokenHash=@tokenHash AND s.revokedAt IS NULL AND s.expiresAt>SYSUTCDATETIME()
  `);
  const customer = result.recordset[0] as CustomerIdentity | undefined;
  if (!customer) return null;
  await pool.request().input('tokenHash', tokenHash).query('UPDATE dbo.CustomerSessions SET lastUsedAt=SYSUTCDATETIME() WHERE tokenHash=@tokenHash');
  return customer;
}

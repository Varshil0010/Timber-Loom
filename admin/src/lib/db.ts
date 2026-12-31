import 'server-only';
import type { IPool } from 'mssql/msnodesqlv8';

let pool: IPool | null = null;
export async function getPool(): Promise<IPool> {
  if (pool) return pool;
  const connectionString = process.env.MSSQL_CONNECTION_STRING;
  if (!connectionString) throw new Error('MSSQL_CONNECTION_STRING is not configured in admin/.env.local');
  const driver = await import('mssql/msnodesqlv8');
  pool = await driver.connect({ connectionString });
  return pool;
}

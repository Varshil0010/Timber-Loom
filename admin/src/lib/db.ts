import 'server-only';
import type { ConnectionPool } from 'mssql';
import { logEvent } from '@/lib/logger';

let pool: ConnectionPool | null = null;
export async function getPool(): Promise<ConnectionPool> {
  if (pool) return pool;
  try {
    const driver = process.env.MSSQL_DRIVER ?? 'msnodesqlv8';
    if (driver === 'msnodesqlv8') {
      const connectionString = process.env.MSSQL_CONNECTION_STRING;
      if (!connectionString) throw new Error('MSSQL_CONNECTION_STRING is required for msnodesqlv8.');
      const native = await import('mssql/msnodesqlv8');
      pool = await native.connect({ connectionString }) as unknown as ConnectionPool;
    } else if (driver === 'tedious') {
      const { MSSQL_SERVER, MSSQL_DATABASE, MSSQL_USER, MSSQL_PASSWORD } = process.env;
      if (!MSSQL_SERVER || !MSSQL_DATABASE || !MSSQL_USER || !MSSQL_PASSWORD) throw new Error('MSSQL_SERVER, MSSQL_DATABASE, MSSQL_USER, and MSSQL_PASSWORD are required for tedious.');
      const sql = await import('mssql');
      pool = await sql.connect({ server: MSSQL_SERVER, port: Number(process.env.MSSQL_PORT ?? 1433), database: MSSQL_DATABASE, user: MSSQL_USER, password: MSSQL_PASSWORD, options: { encrypt: true, trustServerCertificate: process.env.MSSQL_TRUST_SERVER_CERTIFICATE === 'true' }, pool: { max: 10, min: 0, idleTimeoutMillis: 30000 }, connectionTimeout: 15000, requestTimeout: 30000 });
    } else throw new Error('MSSQL_DRIVER must be msnodesqlv8 or tedious.');
    return pool;
  } catch (error) {
    await logEvent('error', 'database_connection_failed', error);
    throw error;
  }
}

/**
 * SQL Server connection selected by MSSQL_DRIVER. LocalDB development keeps
 * the msnodesqlv8 ODBC adapter; production uses the mssql Tedious SQL login.
 * Store queries are only enabled when DB_AVAILABLE=true.
 */
import 'server-only';
import type { ConnectionPool } from 'mssql';
import { logEvent } from '@/lib/logger';

export const DB_AVAILABLE = process.env.DB_AVAILABLE === 'true';

let _pool: ConnectionPool | null = null;
let _dbDisabled = false; // set after a failed connect â€” stops retry storms

export async function getPool(): Promise<ConnectionPool | null> {
  if (!DB_AVAILABLE || _dbDisabled) return null;
  if (_pool) return _pool;

  const driver = process.env.MSSQL_DRIVER ?? 'msnodesqlv8';
  if (driver !== 'msnodesqlv8' && driver !== 'tedious') throw new Error('MSSQL_DRIVER must be msnodesqlv8 or tedious.');

  // Dynamic import keeps the native module out of the build when DB is off
  try {
    if (driver === 'msnodesqlv8') {
      const connectionString = process.env.MSSQL_CONNECTION_STRING;
      if (!connectionString) throw new Error('MSSQL_CONNECTION_STRING is required for msnodesqlv8.');
      const native = await import('mssql/msnodesqlv8');
      _pool = await native.connect({ connectionString }) as unknown as ConnectionPool;
    } else {
      const sql = await import('mssql');
      const { MSSQL_SERVER, MSSQL_DATABASE, MSSQL_USER, MSSQL_PASSWORD } = process.env;
      if (!MSSQL_SERVER || !MSSQL_DATABASE || !MSSQL_USER || !MSSQL_PASSWORD) throw new Error('MSSQL_SERVER, MSSQL_DATABASE, MSSQL_USER, and MSSQL_PASSWORD are required for tedious.');
      _pool = await sql.connect({ server: MSSQL_SERVER, port: Number(process.env.MSSQL_PORT ?? 1433), database: MSSQL_DATABASE, user: MSSQL_USER, password: MSSQL_PASSWORD, options: { encrypt: true, trustServerCertificate: process.env.MSSQL_TRUST_SERVER_CERTIFICATE === 'true' }, pool: { max: 10, min: 0, idleTimeoutMillis: 30000 }, connectionTimeout: 15000, requestTimeout: 30000 });
    }
    return _pool;
  } catch (err) {
    // Do not hide a configured database failure behind sample JSON data.
    _dbDisabled = true;
    await logEvent('error', 'database_connection_failed', err);
    throw err;
  }
}


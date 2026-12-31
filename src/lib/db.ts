/**
 * Database connection — SQL Server via mssql/msnodesqlv8 (ODBC, Windows Auth).
 *
 * STATUS: msnodesqlv8 native bindings could not be built on this machine
 * (Node 26, no matching prebuilt). Query functions in lib/queries/ fall back
 * to local JSON automatically when DB_AVAILABLE is false.
 *
 * To enable SQL later:
 *   1. Run  `npm rebuild msnodesqlv8`  (requires Visual C++ Build Tools).
 *   2. Run  db/setup.sql  in SSMS to create the schema and seed data.
 *   3. Add  DB_AVAILABLE=true  to .env.local.
 */
import 'server-only';
import type { IPool } from 'mssql/msnodesqlv8';

export const DB_AVAILABLE = process.env.DB_AVAILABLE === 'true';

let _pool: IPool | null = null;
let _dbDisabled = false; // set after a failed connect — stops retry storms

export async function getPool(): Promise<IPool | null> {
  if (!DB_AVAILABLE || _dbDisabled) return null;
  if (_pool) return _pool;

  const connStr = process.env.MSSQL_CONNECTION_STRING;
  if (!connStr) throw new Error('MSSQL_CONNECTION_STRING is not set in .env.local');

  // Dynamic import keeps the native module out of the build when DB is off
  try {
    const { connect } = await import('mssql/msnodesqlv8');
    _pool = await connect({ connectionString: connStr });
    return _pool;
  } catch (err) {
    // Do not hide a configured database failure behind sample JSON data.
    _dbDisabled = true;
    console.error('[db] SQL Server connection failed.', err);
    throw err;
  }
}

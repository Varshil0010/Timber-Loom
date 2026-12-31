/**
 * Minimal type declaration for mssql/msnodesqlv8.
 * The package ships no types; this covers the subset we use.
 */
declare module 'mssql/msnodesqlv8' {
  interface IRequest {
    input(name: string, value: unknown): this;
    query(sql: string): Promise<{ recordset: unknown[] }>;
  }
  interface ITransaction {
    begin(): Promise<void>;
    commit(): Promise<void>;
    rollback(): Promise<void>;
    request(): IRequest;
  }
  interface IPool {
    request(): IRequest;
    transaction(): ITransaction;
    close(): Promise<void>;
  }
  function connect(config: { connectionString: string }): Promise<IPool>;
  export { connect, IPool, IRequest };
}

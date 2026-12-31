declare module 'mssql/msnodesqlv8' {
  export interface IRequest {
    input(name: string, value: unknown): this;
    query(sql: string): Promise<{ recordset: unknown[]; rowsAffected: number[] }>;
  }
  export interface ITransaction {
    begin(): Promise<void>;
    commit(): Promise<void>;
    rollback(): Promise<void>;
    request(): IRequest;
  }
  export interface IPool {
    request(): IRequest;
    transaction(): ITransaction;
    close(): Promise<void>;
  }
  export function connect(config: { connectionString: string }): Promise<IPool>;
}

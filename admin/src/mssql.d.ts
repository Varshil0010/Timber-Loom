declare module 'mssql' {
  export interface Request {
    input(name: string, value: unknown): this;
    query(sql: string): Promise<{
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recordset: any[];
      rowsAffected: number[]
    }>;
  }
  export class Transaction {
    begin(): Promise<void>;
    commit(): Promise<void>;
    rollback(): Promise<void>;
    request(): Request;
  }
  export class ConnectionPool {
    request(): Request;
    transaction(): Transaction;
    close(): Promise<void>;
  }
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  export function connect(config: any): Promise<ConnectionPool>;
}




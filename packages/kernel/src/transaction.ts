export interface TxConnection {
  query(sql: string, params?: readonly unknown[]): Promise<unknown[]>;
  begin(): Promise<void>;
  commit(): Promise<void>;
  rollback(): Promise<void>;
}

export interface Store {
  rows: Map<string, string>;
}

/**
 * Run a callback inside a transaction: BEGIN before, COMMIT on success,
 * ROLLBACK when the callback throws. The error is re-thrown after rollback.
 */
export async function withTransaction<T>(
  conn: TxConnection,
  callback: (tx: TxConnection) => Promise<T>,
): Promise<T> {
  await conn.begin();
  try {
    const result = await callback(conn);
    await conn.commit();
    return result;
  } catch (error) {
    await conn.rollback();
    throw error;
  }
}

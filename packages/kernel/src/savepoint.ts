export interface SavepointConnection {
  exec(sql: string): Promise<void>;
}

let savepointCounter = 0;

function nextSavepointName(): string {
  savepointCounter += 1;
  return `sp_${savepointCounter}`;
}

/**
 * Run a callback inside a SAVEPOINT: SAVEPOINT before, RELEASE on success,
 * ROLLBACK TO SAVEPOINT when the callback throws. The error is re-thrown
 * after rollback to the savepoint.
 */
export async function withSavepoint<T>(
  conn: SavepointConnection,
  callback: (sp: SavepointConnection) => Promise<T>,
): Promise<T> {
  const name = nextSavepointName();
  await conn.exec(`SAVEPOINT ${name}`);
  try {
    const result = await callback(conn);
    await conn.exec(`RELEASE SAVEPOINT ${name}`);
    return result;
  } catch (error) {
    await conn.exec(`ROLLBACK TO SAVEPOINT ${name}`);
    throw error;
  }
}

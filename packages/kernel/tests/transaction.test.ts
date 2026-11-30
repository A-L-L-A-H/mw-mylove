import { describe, expect, test } from "bun:test";
import { withTransaction, type TxConnection } from "../src/transaction.ts";

interface LogEntry {
  op: string;
  sql: string;
}

function makeFakeConnection(log: LogEntry[]) {
  const conn: TxConnection = {
    async query(sql: string): Promise<unknown[]> {
      log.push({ op: "query", sql });
      return [];
    },
    async begin(): Promise<void> {
      log.push({ op: "begin", sql: "BEGIN" });
    },
    async commit(): Promise<void> {
      log.push({ op: "commit", sql: "COMMIT" });
    },
    async rollback(): Promise<void> {
      log.push({ op: "rollback", sql: "ROLLBACK" });
    },
  };
  return conn;
}

const WRITE_SQL = "INSERT INTO res_partner (name) VALUES ('Acme')";

describe("transaction wrapper", () => {
  test("commit persists write", async () => {
    const log: LogEntry[] = [];
    const conn = makeFakeConnection(log);

    await withTransaction(conn, async () => {
      await conn.query(WRITE_SQL);
    });

    expect(log.map((e) => e.sql)).toEqual(["BEGIN", WRITE_SQL, "COMMIT"]);
  });

  test("thrown callback rolls back write", async () => {
    const log: LogEntry[] = [];
    const conn = makeFakeConnection(log);

    await expect(
      withTransaction(conn, async () => {
        await conn.query(WRITE_SQL);
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");

    expect(log.map((e) => e.sql)).toEqual(["BEGIN", WRITE_SQL, "ROLLBACK"]);
  });
});

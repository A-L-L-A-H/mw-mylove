import { describe, expect, test } from "bun:test";
import { withSavepoint, type SavepointConnection } from "../src/savepoint.ts";

describe("savepoint wrapper", () => {
  test("savepoint rollback restores prior row state", async () => {
    const executed: string[] = [];
    const rows: string[] = ["existing"];
    const conn: SavepointConnection = {
      async exec(sql: string): Promise<void> {
        executed.push(sql);
        if (sql.startsWith("ROLLBACK TO SAVEPOINT")) {
          rows.pop();
        }
        if (sql.startsWith("INSERT")) {
          rows.push(sql);
        }
      },
    };

    await expect(
      withSavepoint(conn, async () => {
        await conn.exec("INSERT INTO res_partner (name) VALUES ('Temp')");
        expect(rows).toEqual([
          "existing",
          "INSERT INTO res_partner (name) VALUES ('Temp')",
        ]);
        throw new Error("constraint violated");
      }),
    ).rejects.toThrow("constraint violated");

    expect(rows).toEqual(["existing"]);
    expect(
      executed.some((sql) => sql.startsWith("ROLLBACK TO SAVEPOINT")),
    ).toBe(true);
    expect(executed.some((sql) => sql.startsWith("RELEASE SAVEPOINT"))).toBe(
      false,
    );
  });

  test("nested savepoints release in LIFO order", async () => {
    const executed: string[] = [];
    const conn: SavepointConnection = {
      async exec(sql: string): Promise<void> {
        executed.push(sql);
      },
    };

    await withSavepoint(conn, async () => {
      await withSavepoint(conn, async () => {
        await conn.exec("INSERT INTO res_partner (name) VALUES ('Inner')");
      });
      await conn.exec("INSERT INTO res_partner (name) VALUES ('Outer')");
    });

    const savepointNames = executed
      .filter((sql) => sql.startsWith("SAVEPOINT "))
      .map((sql) => sql.split(" ")[1]);
    expect(savepointNames).toHaveLength(2);
    const releaseNames = executed
      .filter((sql) => sql.startsWith("RELEASE SAVEPOINT "))
      .map((sql) => sql.split(" ")[2]);
    expect(releaseNames[0]).toBe(savepointNames[1]);
    expect(releaseNames[1]).toBe(savepointNames[0]);
  });
});

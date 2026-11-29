import { describe, expect, test } from "bun:test";
import {
  introspectSchema,
  type IntrospectionRow,
} from "../src/schema-introspector.ts";

function makeConn(rows: readonly IntrospectionRow[]) {
  return {
    async query(sql: string): Promise<unknown[]> {
      return sql.includes("information_schema.columns") ? rows : [];
    },
  };
}

describe("schema introspector", () => {
  test("lists tables and columns", async () => {
    const conn = makeConn([
      { table_name: "res_partner", column_name: "id", data_type: "integer" },
      { table_name: "res_partner", column_name: "name", data_type: "text" },
      { table_name: "res_users", column_name: "id", data_type: "integer" },
    ]);

    const tables = await introspectSchema(conn);
    expect(tables).toHaveLength(2);
    expect(tables[0].name).toBe("res_partner");
    expect(tables[0].columns).toEqual([
      { name: "id", type: "integer" },
      { name: "name", type: "text" },
    ]);
    expect(tables[1].name).toBe("res_users");
  });

  test("returns empty list on empty database", async () => {
    const conn = makeConn([]);
    const tables = await introspectSchema(conn);
    expect(tables).toEqual([]);
  });
});

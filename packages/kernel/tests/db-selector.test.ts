import { describe, expect, test } from "bun:test";
import { selectDatabase, type DbSelectionInput } from "../src/db-selector.ts";
import type { Pool } from "../src/connector.ts";

const POOL_STUB: Pool = {
  config: {
    host: "localhost",
    port: 5432,
    database: "erp_acme",
    user: "erp",
    password: "secret",
  },
  async query(): Promise<unknown[]> {
    return [];
  },
  async close(): Promise<void> {
    return;
  },
};

const BASE_INPUT: DbSelectionInput = {
  database: "erp_acme",
  registry_generation: 7,
  openPool: () => POOL_STUB,
};

describe("database selector", () => {
  test("returns pinned registry generation with connection", () => {
    const pinned = selectDatabase(BASE_INPUT);
    expect(pinned.registry_generation).toBe(7);
    expect(pinned.pool.config.database).toBe("erp_acme");
  });

  test("rejects missing generation", () => {
    expect(() =>
      selectDatabase({ ...BASE_INPUT, registry_generation: undefined }),
    ).toThrow("registry_generation");
    expect(() =>
      selectDatabase({
        ...BASE_INPUT,
        registry_generation: null as unknown as number,
      }),
    ).toThrow("registry_generation");
  });
});

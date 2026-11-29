import { describe, expect, test } from "bun:test";
import { openPool } from "../src/connector.ts";

const VALID_CONFIG = {
  host: "localhost",
  port: 5432,
  database: "acme",
  user: "erp",
  password: "secret",
};

describe("database connector", () => {
  test("opens pool from config", async () => {
    const pool = openPool(VALID_CONFIG);
    expect(pool.config.host).toBe("localhost");
    expect(pool.config.port).toBe(5432);
    expect(pool.config.database).toBe("acme");
    expect(pool.config.max).toBe(10);
    await pool.close();
  });

  test("invalid config throws DB_CONFIG_INVALID", () => {
    expect(() => openPool({ ...VALID_CONFIG, host: "" })).toThrow(
      "DB_CONFIG_INVALID",
    );
    expect(() => openPool({ ...VALID_CONFIG, port: 0 })).toThrow(
      "DB_CONFIG_INVALID",
    );
    expect(() => openPool({ ...VALID_CONFIG, database: "" })).toThrow(
      "DB_CONFIG_INVALID",
    );
    expect(() => openPool({ ...VALID_CONFIG, max: -1 })).toThrow(
      "DB_CONFIG_INVALID",
    );
  });
});

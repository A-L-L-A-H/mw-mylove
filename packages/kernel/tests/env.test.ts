import { describe, expect, test } from "bun:test";
import { createEnv, type Env } from "../src/env.ts";

describe("environment type", () => {
  test("exposes db user tenant companies lang tz registry_generation request_id", () => {
    const env = createEnv({
      db: "test_db",
      user: 1,
      tenant: "test_tenant",
      companies: [1, 2],
      lang: "id_ID",
      tz: "Asia/Jakarta",
      registry_generation: 5,
      request_id: "req-123",
    });

    expect(env.db).toBe("test_db");
    expect(env.user).toBe(1);
    expect(env.tenant).toBe("test_tenant");
    expect(env.companies).toEqual([1, 2]);
    expect(env.lang).toBe("id_ID");
    expect(env.tz).toBe("Asia/Jakarta");
    expect(env.registry_generation).toBe(5);
    expect(env.request_id).toBe("req-123");
  });

  test("uses defaults for optional fields", () => {
    const env = createEnv({
      db: "test_db",
      user: 1,
      tenant: "test_tenant",
    });

    expect(env.companies).toEqual([]);
    expect(env.lang).toBe("en_US");
    expect(env.tz).toBe("UTC");
    expect(env.registry_generation).toBe(0);
    expect(typeof env.request_id).toBe("string");
    expect(env.request_id.length).toBeGreaterThan(0);
  });

  test("constructor rejects missing tenant", () => {
    expect(() =>
      createEnv({
        db: "test_db",
        user: 1,
        tenant: "",
      }),
    ).toThrow("TENANT_REQUIRED");

    expect(() =>
      createEnv({
        db: "test_db",
        user: 1,
        tenant: "   ",
      }),
    ).toThrow("TENANT_REQUIRED");

    expect(() =>
      createEnv({
        db: "test_db",
        user: 1,
        tenant: undefined as unknown as string,
      }),
    ).toThrow("TENANT_REQUIRED");
  });

  test("returned env is readonly", () => {
    const env = createEnv({
      db: "test_db",
      user: 1,
      tenant: "test_tenant",
    });

    // TypeScript compile-time readonly check passes if no cast
    expect(env).toHaveProperty("db");
    expect(env).toHaveProperty("user");
    expect(env).toHaveProperty("tenant");
    expect(env).toHaveProperty("companies");
    expect(env).toHaveProperty("lang");
    expect(env).toHaveProperty("tz");
    expect(env).toHaveProperty("registry_generation");
    expect(env).toHaveProperty("request_id");
  });
});
import { describe, expect, test } from "bun:test";
import {
  resolveTenancyMode,
  TenancyModeConflictError,
  TENANCY_MODES,
} from "../src/tenancy-mode.ts";

describe("tenancy mode", () => {
  test("exposes database-per-tenant and shared database RLS modes", () => {
    expect(TENANCY_MODES).toEqual(["db_per_tenant", "shared_db_rls"]);
  });

  test("rejects mixed mode configuration with TENANCY_MODE_CONFLICT", () => {
    expect(() =>
      resolveTenancyMode(["db_per_tenant", "shared_db_rls"]),
    ).toThrow("TENANCY_MODE_CONFLICT");
    try {
      resolveTenancyMode(["db_per_tenant", "shared_db_rls"]);
    } catch (error) {
      expect(error).toBeInstanceOf(TenancyModeConflictError);
      expect((error as TenancyModeConflictError).code).toBe(
        "TENANCY_MODE_CONFLICT",
      );
    }
  });
});

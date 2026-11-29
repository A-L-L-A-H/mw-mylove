import { describe, expect, test } from "bun:test";
import {
  resolveTenantDatabase,
  type TenantRegistry,
} from "../src/tenant-resolver.ts";

const registry: TenantRegistry = {
  resolve(key: string) {
    const map: Record<string, string> = {
      acme: "erp_acme",
      globex: "erp_globex",
    };
    return map[key] ? { key, database: map[key] } : undefined;
  },
};

describe("tenant resolver", () => {
  test("maps tenant key to database name", () => {
    expect(resolveTenantDatabase(registry, "acme")).toBe("erp_acme");
    expect(resolveTenantDatabase(registry, "globex")).toBe("erp_globex");
  });

  test("unknown tenant throws TENANT_NOT_FOUND", () => {
    expect(() => resolveTenantDatabase(registry, "nope")).toThrow(
      "TENANT_NOT_FOUND",
    );
    expect(() => resolveTenantDatabase(registry, "")).toThrow(
      "TENANT_NOT_FOUND",
    );
  });
});

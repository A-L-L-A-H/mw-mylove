import { describe, expect, test } from "bun:test";
import {
  validateTenantAccess,
  checkTenant,
  checkTenantRelation,
  createTenantGuard,
  filterByTenant,
  assertSameTenant,
  TenantGuardError,
  type TenantGuardConfig,
} from "../src/tenant-guard.ts";
import type { Environment } from "../src/env-api.ts";

describe("tenant-guard (W053)", () => {
  const allowedTenants = [1, 2, 3];
  const config: TenantGuardConfig = {
    allowedTenants,
    checkTenantField: "tenant_id",
  };

  const createEnv = (tenant: string | number | null): Environment => ({
    user: 1,
    tenant,
    context: {},
    sudo: false,
  });

  test("allowed tenant subset validated - valid tenant", () => {
    const env = createEnv(1);
    expect(() => validateTenantAccess(env, config)).not.toThrow();
  });

  test("allowed tenant subset validated - invalid tenant throws", () => {
    const env = createEnv(99);
    expect(() => validateTenantAccess(env, config)).toThrow(TenantGuardError);
    expect(() => validateTenantAccess(env, config)).toThrow(
      "TENANT_NOT_ALLOWED",
    );
  });

  test("allowed tenant subset validated - no tenant throws", () => {
    const env = createEnv(null);
    expect(() => validateTenantAccess(env, config)).toThrow(TenantGuardError);
    expect(() => validateTenantAccess(env, config)).toThrow("NO_TENANT");
  });

  test("checkTenant passes for matching tenant", () => {
    const record = { id: 1, name: "Test", tenant_id: 1 };
    expect(() => checkTenant(record, config)).not.toThrow();
  });

  test("checkTenant throws for non-matching tenant", () => {
    const record = { id: 1, name: "Test", tenant_id: 99 };
    expect(() => checkTenant(record, config)).toThrow(TenantGuardError);
    expect(() => checkTenant(record, config)).toThrow("CROSS_TENANT_VIOLATION");
  });

  test("checkTenant skips when field missing", () => {
    const record = { id: 1, name: "Test" };
    expect(() => checkTenant(record, config)).not.toThrow();
  });

  test("checkTenant skips when field is null", () => {
    const record = { id: 1, name: "Test", tenant_id: null };
    expect(() => checkTenant(record, config)).not.toThrow();
  });

  test("cross-tenant relation with checkTenant throws", () => {
    const source = { id: 1, name: "Source", tenant_id: 1 };
    const target = { id: 2, name: "Target", tenant_id: 2 };

    expect(() => checkTenantRelation(source, target, config)).toThrow(
      TenantGuardError,
    );
    expect(() => checkTenantRelation(source, target, config)).toThrow(
      "CROSS_TENANT_RELATION",
    );
  });

  test("checkTenantRelation passes for same tenant", () => {
    const source = { id: 1, name: "Source", tenant_id: 1 };
    const target = { id: 2, name: "Target", tenant_id: 1 };

    expect(() => checkTenantRelation(source, target, config)).not.toThrow();
  });

  test("checkTenantRelation skips when field missing on either", () => {
    const source = { id: 1, name: "Source" };
    const target = { id: 2, name: "Target", tenant_id: 1 };

    expect(() => checkTenantRelation(source, target, config)).not.toThrow();
  });

  test("createTenantGuard returns all validator functions", () => {
    const guard = createTenantGuard(config);

    expect(typeof guard.validateAccess).toBe("function");
    expect(typeof guard.checkRecord).toBe("function");
    expect(typeof guard.checkRelation).toBe("function");
  });

  test("filterByTenant keeps allowed tenants", () => {
    const records = [
      { id: 1, name: "A", tenant_id: 1 },
      { id: 2, name: "B", tenant_id: 2 },
      { id: 3, name: "C", tenant_id: 99 },
      { id: 4, name: "D" },
    ];

    const filtered = filterByTenant(records, config);

    expect(filtered).toHaveLength(3);
    expect(filtered.map((r) => r.id)).toEqual([1, 2, 4]);
  });

  test("filterByTenant removes disallowed tenants", () => {
    const records = [
      { id: 1, name: "A", tenant_id: 1 },
      { id: 2, name: "B", tenant_id: 99 },
    ];

    const filtered = filterByTenant(records, config);

    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe(1);
  });

  test("assertSameTenant passes for single tenant", () => {
    const records = [
      { id: 1, tenant_id: 1 },
      { id: 2, tenant_id: 1 },
      { id: 3, tenant_id: 1 },
    ];

    expect(() => assertSameTenant(records, "tenant_id")).not.toThrow();
  });

  test("assertSameTenant passes for no tenant field", () => {
    const records = [{ id: 1 }, { id: 2 }];

    expect(() => assertSameTenant(records, "tenant_id")).not.toThrow();
  });

  test("assertSameTenant throws for multiple tenants", () => {
    const records = [
      { id: 1, tenant_id: 1 },
      { id: 2, tenant_id: 2 },
    ];

    expect(() => assertSameTenant(records, "tenant_id")).toThrow(
      TenantGuardError,
    );
    expect(() => assertSameTenant(records, "tenant_id")).toThrow(
      "MULTIPLE_TENANTS",
    );
  });

  test("assertSameTenant throws for mixed null and tenant", () => {
    const records = [
      { id: 1, tenant_id: 1 },
      { id: 2, tenant_id: null },
      { id: 3, tenant_id: 2 },
    ];

    expect(() => assertSameTenant(records, "tenant_id")).toThrow(
      "MULTIPLE_TENANTS",
    );
  });

  test("TenantGuardError contains correct metadata", () => {
    try {
      const env = createEnv(99);
      validateTenantAccess(env, config);
    } catch (error) {
      expect(error).toBeInstanceOf(TenantGuardError);
      expect((error as TenantGuardError).code).toBe("TENANT_NOT_ALLOWED");
      expect((error as TenantGuardError).tenantId).toBe(99);
      expect((error as TenantGuardError).allowedTenants).toEqual([1, 2, 3]);
    }
  });

  test("checkTenantRelation with custom field name", () => {
    const customConfig: TenantGuardConfig = {
      allowedTenants: [1, 2],
      checkTenantField: "org_id",
    };

    const source = { id: 1, org_id: 1 };
    const target = { id: 2, org_id: 2 };

    expect(() => checkTenantRelation(source, target, customConfig)).toThrow(
      "CROSS_TENANT_RELATION",
    );
  });
});

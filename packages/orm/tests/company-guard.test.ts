import { describe, expect, test } from "bun:test";
import {
  validateCompanyAccess,
  checkCompany,
  checkCompanyRelation,
  createCompanyGuard,
  filterByCompany,
  assertSameCompany,
  CompanyGuardError,
  type CompanyGuardConfig,
} from "../src/company-guard.ts";
import type { Environment } from "../src/env-api.ts";

describe("company-guard (W052)", () => {
  const allowedCompanies = [1, 2, 3];
  const config: CompanyGuardConfig = {
    allowedCompanies,
    checkCompanyField: "company_id",
  };

  const createEnv = (company: string | number | null): Environment => ({
    user: 1,
    company,
    context: {},
    sudo: false,
  });

  test("allowed company subset validated - valid company", () => {
    const env = createEnv(1);
    expect(() => validateCompanyAccess(env, config)).not.toThrow();
  });

  test("allowed company subset validated - invalid company throws", () => {
    const env = createEnv(99);
    expect(() => validateCompanyAccess(env, config)).toThrow(CompanyGuardError);
    expect(() => validateCompanyAccess(env, config)).toThrow(
      "COMPANY_NOT_ALLOWED",
    );
  });

  test("allowed company subset validated - no company throws", () => {
    const env = createEnv(null);
    expect(() => validateCompanyAccess(env, config)).toThrow(CompanyGuardError);
    expect(() => validateCompanyAccess(env, config)).toThrow("NO_COMPANY");
  });

  test("checkCompany passes for matching company", () => {
    const record = { id: 1, name: "Test", company_id: 1 };
    expect(() => checkCompany(record, config)).not.toThrow();
  });

  test("checkCompany throws for non-matching company", () => {
    const record = { id: 1, name: "Test", company_id: 99 };
    expect(() => checkCompany(record, config)).toThrow(CompanyGuardError);
    expect(() => checkCompany(record, config)).toThrow(
      "CROSS_COMPANY_VIOLATION",
    );
  });

  test("checkCompany skips when field missing", () => {
    const record = { id: 1, name: "Test" };
    expect(() => checkCompany(record, config)).not.toThrow();
  });

  test("checkCompany skips when field is null", () => {
    const record = { id: 1, name: "Test", company_id: null };
    expect(() => checkCompany(record, config)).not.toThrow();
  });

  test("cross-company relation with checkCompany throws", () => {
    const source = { id: 1, name: "Source", company_id: 1 };
    const target = { id: 2, name: "Target", company_id: 2 };

    expect(() => checkCompanyRelation(source, target, config)).toThrow(
      CompanyGuardError,
    );
    expect(() => checkCompanyRelation(source, target, config)).toThrow(
      "CROSS_COMPANY_RELATION",
    );
  });

  test("checkCompanyRelation passes for same company", () => {
    const source = { id: 1, name: "Source", company_id: 1 };
    const target = { id: 2, name: "Target", company_id: 1 };

    expect(() => checkCompanyRelation(source, target, config)).not.toThrow();
  });

  test("checkCompanyRelation skips when field missing on either", () => {
    const source = { id: 1, name: "Source" };
    const target = { id: 2, name: "Target", company_id: 1 };

    expect(() => checkCompanyRelation(source, target, config)).not.toThrow();
  });

  test("createCompanyGuard returns all validator functions", () => {
    const guard = createCompanyGuard(config);

    expect(typeof guard.validateAccess).toBe("function");
    expect(typeof guard.checkRecord).toBe("function");
    expect(typeof guard.checkRelation).toBe("function");
  });

  test("filterByCompany keeps allowed companies", () => {
    const records = [
      { id: 1, name: "A", company_id: 1 },
      { id: 2, name: "B", company_id: 2 },
      { id: 3, name: "C", company_id: 99 },
      { id: 4, name: "D" }, // no company
    ];

    const filtered = filterByCompany(records, config);

    expect(filtered).toHaveLength(3);
    expect(filtered.map((r) => r.id)).toEqual([1, 2, 4]);
  });

  test("filterByCompany removes disallowed companies", () => {
    const records = [
      { id: 1, name: "A", company_id: 1 },
      { id: 2, name: "B", company_id: 99 },
    ];

    const filtered = filterByCompany(records, config);

    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe(1);
  });

  test("assertSameCompany passes for single company", () => {
    const records = [
      { id: 1, company_id: 1 },
      { id: 2, company_id: 1 },
      { id: 3, company_id: 1 },
    ];

    expect(() => assertSameCompany(records, "company_id")).not.toThrow();
  });

  test("assertSameCompany passes for no company field", () => {
    const records = [{ id: 1 }, { id: 2 }];

    expect(() => assertSameCompany(records, "company_id")).not.toThrow();
  });

  test("assertSameCompany throws for multiple companies", () => {
    const records = [
      { id: 1, company_id: 1 },
      { id: 2, company_id: 2 },
    ];

    expect(() => assertSameCompany(records, "company_id")).toThrow(
      CompanyGuardError,
    );
    expect(() => assertSameCompany(records, "company_id")).toThrow(
      "MULTIPLE_COMPANIES",
    );
  });

  test("assertSameCompany throws for mixed null and company", () => {
    const records = [
      { id: 1, company_id: 1 },
      { id: 2, company_id: null },
      { id: 3, company_id: 2 },
    ];

    expect(() => assertSameCompany(records, "company_id")).toThrow(
      "MULTIPLE_COMPANIES",
    );
  });

  test("CompanyGuardError contains correct metadata", () => {
    try {
      const env = createEnv(99);
      validateCompanyAccess(env, config);
    } catch (error) {
      expect(error).toBeInstanceOf(CompanyGuardError);
      expect((error as CompanyGuardError).code).toBe("COMPANY_NOT_ALLOWED");
      expect((error as CompanyGuardError).companyId).toBe(99);
      expect((error as CompanyGuardError).allowedCompanies).toEqual([1, 2, 3]);
    }
  });

  test("checkCompanyRelation with custom field name", () => {
    const customConfig: CompanyGuardConfig = {
      allowedCompanies: [1, 2],
      checkCompanyField: "tenant_id",
    };

    const source = { id: 1, tenant_id: 1 };
    const target = { id: 2, tenant_id: 2 };

    expect(() => checkCompanyRelation(source, target, customConfig)).toThrow(
      "CROSS_COMPANY_RELATION",
    );
  });
});

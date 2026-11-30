import { describe, expect, test } from "bun:test";
import type { DomainNode } from "../src/domain-ast.ts";
import {
  validateDomain,
  normalizeDomain,
  evaluateDomain,
  isValidOperator,
  DomainError,
} from "../src/domain-ast.ts";

describe("domain-ast (W041)", () => {
  test("AST supports AND OR NOT", () => {
    const domain: DomainNode = [
      "&",
      ["=", "state", "active"],
      ["|", [">", "amount", 100], ["=", "type", "service"]],
    ];
    validateDomain(domain);

    const record1 = { state: "active", amount: 150, type: "product" };
    const record2 = { state: "active", amount: 50, type: "service" };
    const record3 = { state: "done", amount: 150, type: "product" };

    expect(evaluateDomain(domain, record1)).toBe(true); // active AND (150 > 100 OR type=service)
    expect(evaluateDomain(domain, record2)).toBe(true); // active AND (50 > 100 OR type=service)
    expect(evaluateDomain(domain, record3)).toBe(false); // done fails first condition
  });

  test("operator not in catalogue fails DOMAIN_OPERATOR_INVALID", () => {
    const domain: DomainNode = {
      field: "name",
      operator: "invalid_op" as any,
      value: "test",
    };

    expect(() => validateDomain(domain)).toThrow(DomainError);
    expect(() => validateDomain(domain)).toThrow(
      "Invalid operator: invalid_op",
    );
  });

  test("leaf domain with valid operators", () => {
    const operators = [
      "=",
      "!=",
      ">",
      "<",
      ">=",
      "<=",
      "in",
      "not in",
      "like",
      "ilike",
      "not like",
      "not ilike",
      "=like",
      "=ilike",
    ];

    for (const op of operators) {
      const domain: DomainNode = { field: "name", operator: op, value: "test" };
      expect(() => validateDomain(domain)).not.toThrow();
    }
  });

  test("binary operator AND with two leaves", () => {
    const domain: DomainNode = [
      "&",
      { field: "a", operator: "=", value: 1 },
      { field: "b", operator: ">", value: 2 },
    ];
    validateDomain(domain);

    expect(evaluateDomain(domain, { a: 1, b: 3 })).toBe(true);
    expect(evaluateDomain(domain, { a: 1, b: 1 })).toBe(false);
    expect(evaluateDomain(domain, { a: 2, b: 3 })).toBe(false);
  });

  test("binary operator OR with two leaves", () => {
    const domain: DomainNode = [
      "|",
      { field: "a", operator: "=", value: 1 },
      { field: "b", operator: "=", value: 2 },
    ];
    validateDomain(domain);

    expect(evaluateDomain(domain, { a: 1, b: 3 })).toBe(true);
    expect(evaluateDomain(domain, { a: 5, b: 2 })).toBe(true);
    expect(evaluateDomain(domain, { a: 5, b: 3 })).toBe(false);
  });

  test("unary operator NOT with leaf", () => {
    const domain: DomainNode = ["!", { field: "a", operator: "=", value: 1 }];
    validateDomain(domain);

    expect(evaluateDomain(domain, { a: 1 })).toBe(false);
    expect(evaluateDomain(domain, { a: 2 })).toBe(true);
  });

  test("unary operator 'not' with leaf", () => {
    const domain: DomainNode = ["not", { field: "a", operator: "=", value: 1 }];
    validateDomain(domain);

    expect(evaluateDomain(domain, { a: 1 })).toBe(false);
    expect(evaluateDomain(domain, { a: 2 })).toBe(true);
  });

  test("nested complex domain", () => {
    const domain: DomainNode = [
      "&",
      [
        "|",
        { field: "a", operator: "=", value: 1 },
        { field: "b", operator: "=", value: 2 },
      ],
      ["!", { field: "c", operator: "=", value: 3 }],
    ];
    validateDomain(domain);

    expect(evaluateDomain(domain, { a: 1, c: 4 })).toBe(true); // (a=1 OR b=2) AND NOT c=3
    expect(evaluateDomain(domain, { a: 5, b: 2, c: 4 })).toBe(true);
    expect(evaluateDomain(domain, { a: 1, c: 3 })).toBe(false); // c=3 makes NOT fail
    expect(evaluateDomain(domain, { a: 5, b: 5, c: 4 })).toBe(false); // neither a=1 nor b=2
  });

  test("in operator", () => {
    const domain: DomainNode = {
      field: "status",
      operator: "in",
      value: ["active", "pending"],
    };
    validateDomain(domain);

    expect(evaluateDomain(domain, { status: "active" })).toBe(true);
    expect(evaluateDomain(domain, { status: "pending" })).toBe(true);
    expect(evaluateDomain(domain, { status: "done" })).toBe(false);
  });

  test("not in operator", () => {
    const domain: DomainNode = {
      field: "status",
      operator: "not in",
      value: ["cancelled", "rejected"],
    };
    validateDomain(domain);

    expect(evaluateDomain(domain, { status: "active" })).toBe(true);
    expect(evaluateDomain(domain, { status: "cancelled" })).toBe(false);
  });

  test("like operator case insensitive", () => {
    const domain: DomainNode = {
      field: "name",
      operator: "like",
      value: "%test%",
    };
    validateDomain(domain);

    expect(evaluateDomain(domain, { name: "Test Value" })).toBe(true);
    expect(evaluateDomain(domain, { name: "TEST" })).toBe(true);
    expect(evaluateDomain(domain, { name: "other" })).toBe(false);
  });

  test("ilike operator", () => {
    const domain: DomainNode = {
      field: "name",
      operator: "ilike",
      value: "%TEST%",
    };
    validateDomain(domain);

    expect(evaluateDomain(domain, { name: "test value" })).toBe(true);
  });

  test("normalizeDomain converts array leaf to object", () => {
    const domain: DomainNode = ["name", "=", "test"];
    const normalized = normalizeDomain(domain);

    expect(normalized).toEqual({ field: "name", operator: "=", value: "test" });
  });

  test("normalizeDomain preserves complex domain", () => {
    const domain: DomainNode = ["&", ["name", "=", "test"], ["age", ">", 18]];
    const normalized = normalizeDomain(domain);

    expect(normalized).toEqual([
      "&",
      { field: "name", operator: "=", value: "test" },
      { field: "age", operator: ">", value: 18 },
    ]);
  });

  test("isValidOperator returns true for valid operators", () => {
    expect(isValidOperator("=")).toBe(true);
    expect(isValidOperator("in")).toBe(true);
    expect(isValidOperator("like")).toBe(true);
  });

  test("isValidOperator returns false for invalid operators", () => {
    expect(isValidOperator("invalid")).toBe(false);
    expect(isValidOperator("==")).toBe(false);
  });

  test("binary operator validation fails with wrong arg count", () => {
    const domain: DomainNode = ["&", { field: "a", operator: "=", value: 1 }];

    expect(() => validateDomain(domain)).toThrow(
      "Binary operator & requires 2 arguments",
    );
  });

  test("unary operator validation fails with wrong arg count", () => {
    const domain: DomainNode = [
      "!",
      { field: "a", operator: "=", value: 1 },
      { field: "b", operator: "=", value: 2 },
    ];

    expect(() => validateDomain(domain)).toThrow(
      "Unary operator ! requires 1 argument",
    );
  });
});

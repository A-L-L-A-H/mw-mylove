import { describe, expect, test } from "bun:test";
import {
  createInverseHandler,
  createSearchHandler,
  applyInverseWrite,
  applySearchHandler,
  buildDefaultInverseWrite,
  buildDefaultSearch,
  type InverseHandler,
  type SearchHandler,
} from "../src/inverse-search.ts";

describe("inverse-search (W049)", () => {
  test("inverse write propagates to source", () => {
    const handlers: readonly InverseHandler[] = [
      createInverseHandler(
        "partner_name",
        ["partner_id", "name"],
        (value, _source) => ({ partner_id: { name: value } }),
      ),
    ];

    const result = applyInverseWrite(
      handlers,
      "partner_name",
      "New Partner",
      {},
    );

    expect(result).toEqual({ partner_id: { name: "New Partner" } });
  });

  test("inverse write with nested path", () => {
    const handlers: readonly InverseHandler[] = [
      createInverseHandler(
        "partner_country",
        ["partner_id", "country_id", "name"],
        (value, _source) => ({ partner_id: { country_id: { name: value } } }),
      ),
    ];

    const result = applyInverseWrite(handlers, "partner_country", "USA", {});

    expect(result).toEqual({ partner_id: { country_id: { name: "USA" } } });
  });

  test("inverse write returns null for unknown field", () => {
    const handlers: readonly InverseHandler[] = [
      createInverseHandler("known_field", ["path"], (v) => ({ path: v })),
    ];

    const result = applyInverseWrite(handlers, "unknown_field", "value", {});

    expect(result).toBeNull();
  });

  test("search handler returns valid domain AST", () => {
    const handlers: readonly SearchHandler[] = [
      createSearchHandler(
        "partner_name",
        ["partner_id", "name"],
        (value, operator) => ["partner_id.name", operator, value],
      ),
    ];

    const result = applySearchHandler(
      handlers,
      "partner_name",
      "Test",
      "=like",
    );

    expect(result).toEqual(["partner_id.name", "=like", "Test"]);
  });

  test("search handler with different operators", () => {
    const handlers: readonly SearchHandler[] = [
      createSearchHandler(
        "partner_email",
        ["partner_id", "email"],
        (value, operator) => ["partner_id.email", operator, value],
      ),
    ];

    expect(
      applySearchHandler(handlers, "partner_email", "test@example.com", "="),
    ).toEqual(["partner_id.email", "=", "test@example.com"]);
    expect(
      applySearchHandler(handlers, "partner_email", "test%", "=like"),
    ).toEqual(["partner_id.email", "=like", "test%"]);
    expect(
      applySearchHandler(handlers, "partner_email", ["a", "b"], "in"),
    ).toEqual(["partner_id.email", "in", ["a", "b"]]);
  });

  test("search handler returns null for unknown field", () => {
    const handlers: readonly SearchHandler[] = [
      createSearchHandler("known", ["path"], (v, op) => ["path", op, v]),
    ];

    const result = applySearchHandler(handlers, "unknown", "value", "=");

    expect(result).toBeNull();
  });

  test("buildDefaultInverseWrite creates nested structure", () => {
    const writeFn = buildDefaultInverseWrite(["partner_id", "name"]);

    const result = writeFn("Test Partner", {});

    expect(result).toEqual({ partner_id: { name: "Test Partner" } });
  });

  test("buildDefaultInverseWrite with single segment", () => {
    const writeFn = buildDefaultInverseWrite(["name"]);

    const result = writeFn("Test", {});

    expect(result).toEqual({ name: "Test" });
  });

  test("buildDefaultInverseWrite with deep nesting", () => {
    const writeFn = buildDefaultInverseWrite(["a", "b", "c", "d"]);

    const result = writeFn("deep", {});

    expect(result).toEqual({ a: { b: { c: { d: "deep" } } } });
  });

  test("buildDefaultSearch creates domain leaf", () => {
    const searchFn = buildDefaultSearch(["partner_id", "name"]);

    const result = searchFn("Test", "=like");

    expect(result).toEqual(["partner_id.name", "=like", "Test"]);
  });

  test("buildDefaultSearch normalizes invalid operator", () => {
    const searchFn = buildDefaultSearch(["field"]);

    const result = searchFn("value", "invalid_op");

    expect(result).toEqual(["field", "=", "value"]);
  });

  test("buildDefaultSearch supports all valid operators", () => {
    const searchFn = buildDefaultSearch(["field"]);
    const validOps = [
      "=",
      "!=",
      ">",
      ">=",
      "<",
      "<=",
      "=like",
      "=ilike",
      "in",
      "not in",
    ];

    for (const op of validOps) {
      const result = searchFn("value", op);
      expect(result).toEqual(["field", op, "value"]);
    }
  });

  test("multiple handlers can be registered", () => {
    const inverseHandlers: readonly InverseHandler[] = [
      createInverseHandler("name", ["partner_id", "name"], (v) => ({
        partner_id: { name: v },
      })),
      createInverseHandler("email", ["partner_id", "email"], (v) => ({
        partner_id: { email: v },
      })),
    ];

    const searchHandlers: readonly SearchHandler[] = [
      createSearchHandler("name", ["partner_id", "name"], (v, op) => [
        "partner_id.name",
        op,
        v,
      ]),
      createSearchHandler("email", ["partner_id", "email"], (v, op) => [
        "partner_id.email",
        op,
        v,
      ]),
    ];

    expect(applyInverseWrite(inverseHandlers, "name", "John", {})).toEqual({
      partner_id: { name: "John" },
    });
    expect(
      applyInverseWrite(inverseHandlers, "email", "john@test.com", {}),
    ).toEqual({
      partner_id: { email: "john@test.com" },
    });
    expect(applySearchHandler(searchHandlers, "name", "John", "=")).toEqual([
      "partner_id.name",
      "=",
      "John",
    ]);
    expect(
      applySearchHandler(searchHandlers, "email", "john@test.com", "="),
    ).toEqual(["partner_id.email", "=", "john@test.com"]);
  });

  test("handler functions receive source record for context", () => {
    let receivedSource: Record<string, unknown> | null = null;
    const handlers: readonly InverseHandler[] = [
      createInverseHandler(
        "computed",
        ["target", "field"],
        (_value, source) => {
          receivedSource = source;
          return { target: { field: "processed" } };
        },
      ),
    ];

    const sourceRecord = { id: 1, context: "test" };
    applyInverseWrite(handlers, "computed", "value", sourceRecord);

    expect(receivedSource).toBe(sourceRecord);
  });
});

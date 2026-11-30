import { describe, expect, test } from "bun:test";
import {
  compileDomain,
  compileSelect,
  compileCount,
} from "../src/domain-sql-compiler.ts";

describe("domain-sql-compiler (W042)", () => {
  test("compiler emits placeholders for all values", () => {
    const domain = { field: "name", operator: "=", value: "test" };
    const result = compileDomain(domain);

    expect(result.sql).toBe("WHERE name = $1");
    expect(result.params).toEqual(["test"]);
  });

  test("compiler rejects caller supplied sort column", () => {
    const domain = { field: "name", operator: "=", value: "test" };

    expect(() =>
      compileSelect(domain, {
        table: "users",
        orderBy: "DROP TABLE users; --",
      }),
    ).toThrow("Invalid ORDER BY clause");
  });

  test("compiler rejects invalid ORDER BY with semicolon", () => {
    const domain = { field: "name", operator: "=", value: "test" };

    expect(() =>
      compileSelect(domain, {
        table: "users",
        orderBy: "name; DROP TABLE users",
      }),
    ).toThrow("Invalid ORDER BY clause");
  });

  test("compiler accepts valid ORDER BY", () => {
    const domain = { field: "name", operator: "=", value: "test" };
    const result = compileSelect(domain, {
      table: "users",
      orderBy: "name ASC",
    });

    expect(result.sql).toContain("ORDER BY name ASC");
  });

  test("compiler accepts valid ORDER BY with table alias", () => {
    const domain = { field: "name", operator: "=", value: "test" };
    const result = compileSelect(domain, {
      table: "users",
      tableAlias: "u",
      orderBy: "u.name DESC",
    });

    expect(result.sql).toContain("ORDER BY u.name DESC");
  });

  test("AND compiles to AND", () => {
    const domain = [
      "&",
      { field: "a", operator: "=", value: 1 },
      { field: "b", operator: ">", value: 2 },
    ];
    const result = compileDomain(domain);

    expect(result.sql).toBe("WHERE (a = $1 AND b > $2)");
    expect(result.params).toEqual([1, 2]);
  });

  test("OR compiles to OR", () => {
    const domain = [
      "|",
      { field: "a", operator: "=", value: 1 },
      { field: "b", operator: "=", value: 2 },
    ];
    const result = compileDomain(domain);

    expect(result.sql).toBe("WHERE (a = $1 OR b = $2)");
    expect(result.params).toEqual([1, 2]);
  });

  test("NOT compiles to NOT", () => {
    const domain = ["!", { field: "a", operator: "=", value: 1 }];
    const result = compileDomain(domain);

    expect(result.sql).toBe("WHERE (NOT a = $1)");
    expect(result.params).toEqual([1]);
  });

  test("in operator compiles with multiple placeholders", () => {
    const domain = {
      field: "status",
      operator: "in",
      value: ["active", "pending", "done"],
    };
    const result = compileDomain(domain);

    expect(result.sql).toBe("WHERE status IN ($1, $2, $3)");
    expect(result.params).toEqual(["active", "pending", "done"]);
  });

  test("not in operator compiles with multiple placeholders", () => {
    const domain = {
      field: "status",
      operator: "not in",
      value: ["cancelled", "rejected"],
    };
    const result = compileDomain(domain);

    expect(result.sql).toBe("WHERE status NOT IN ($1, $2)");
    expect(result.params).toEqual(["cancelled", "rejected"]);
  });

  test("like operator compiles with placeholder", () => {
    const domain = { field: "name", operator: "like", value: "%test%" };
    const result = compileDomain(domain);

    expect(result.sql).toBe("WHERE name LIKE $1");
    expect(result.params).toEqual(["%test%"]);
  });

  test("ilike operator compiles with placeholder", () => {
    const domain = { field: "name", operator: "ilike", value: "%TEST%" };
    const result = compileDomain(domain);

    expect(result.sql).toBe("WHERE name ILIKE $1");
    expect(result.params).toEqual(["%TEST%"]);
  });

  test("complex nested domain compiles correctly", () => {
    const domain = [
      "&",
      [
        "|",
        { field: "a", operator: "=", value: 1 },
        { field: "b", operator: "=", value: 2 },
      ],
      ["!", { field: "c", operator: "=", value: 3 }],
    ];
    const result = compileDomain(domain);

    expect(result.sql).toBe("WHERE ((a = $1 OR b = $2) AND (NOT c = $3))");
    expect(result.params).toEqual([1, 2, 3]);
  });

  test("compileSelect generates full SELECT query", () => {
    const domain = { field: "active", operator: "=", value: true };
    const result = compileSelect(domain, {
      table: "users",
      columns: ["id", "name", "email"],
      orderBy: "name ASC",
      limit: 10,
      offset: 20,
    });

    expect(result.sql).toBe(
      "SELECT id, name, email FROM users WHERE active = $1 ORDER BY name ASC LIMIT 10 OFFSET 20",
    );
    expect(result.params).toEqual([true]);
  });

  test("compileSelect with table alias", () => {
    const domain = { field: "name", operator: "=", value: "test" };
    const result = compileSelect(domain, {
      table: "users",
      tableAlias: "u",
      columns: ["u.id", "u.name"],
    });

    expect(result.sql).toBe(
      "SELECT u.id, u.name FROM users AS u WHERE u.name = $1",
    );
    expect(result.params).toEqual(["test"]);
  });

  test("compileSelect with allowedColumns rejects disallowed column", () => {
    const domain = { field: "secret", operator: "=", value: "test" };

    expect(() =>
      compileSelect(domain, {
        table: "users",
        allowedColumns: ["id", "name"],
      }),
    ).toThrow("Column secret is not allowed in domain");
  });

  test("compileSelect with allowedColumns accepts allowed column", () => {
    const domain = { field: "name", operator: "=", value: "test" };
    const result = compileSelect(domain, {
      table: "users",
      allowedColumns: ["id", "name"],
    });

    expect(result.sql).toBe("SELECT * FROM users WHERE name = $1");
    expect(result.params).toEqual(["test"]);
  });

  test("compileCount generates COUNT query", () => {
    const domain = { field: "active", operator: "=", value: true };
    const result = compileCount(domain, { table: "users" });

    expect(result.sql).toBe("SELECT COUNT(*) FROM users WHERE active = $1");
    expect(result.params).toEqual([true]);
  });

  test("compileCount with table alias", () => {
    const domain = { field: "name", operator: "=", value: "test" };
    const result = compileCount(domain, { table: "users", tableAlias: "u" });

    expect(result.sql).toBe(
      "SELECT COUNT(*) FROM users AS u WHERE u.name = $1",
    );
    expect(result.params).toEqual(["test"]);
  });

  test("empty IN array throws", () => {
    const domain = { field: "id", operator: "in", value: [] };

    expect(() => compileDomain(domain)).toThrow(
      "IN/NOT IN requires non-empty array",
    );
  });

  test("invalid LIMIT throws", () => {
    const domain = { field: "id", operator: "=", value: 1 };

    expect(() =>
      compileSelect(domain, {
        table: "users",
        limit: -1,
      }),
    ).toThrow("LIMIT must be non-negative integer");
  });

  test("invalid OFFSET throws", () => {
    const domain = { field: "id", operator: "=", value: 1 };

    expect(() =>
      compileSelect(domain, {
        table: "users",
        offset: -1,
      }),
    ).toThrow("OFFSET must be non-negative integer");
  });

  test("non-integer LIMIT throws", () => {
    const domain = { field: "id", operator: "=", value: 1 };

    expect(() =>
      compileSelect(domain, {
        table: "users",
        limit: 1.5,
      }),
    ).toThrow("LIMIT must be non-negative integer");
  });

  test("array leaf format [field, operator, value] compiles", () => {
    const domain = ["name", "=", "test"];
    const result = compileDomain(domain);

    expect(result.sql).toBe("WHERE name = $1");
    expect(result.params).toEqual(["test"]);
  });

  test("array leaf format [operator, field, value] compiles", () => {
    const domain = ["=", "name", "test"];
    const result = compileDomain(domain);

    expect(result.sql).toBe("WHERE name = $1");
    expect(result.params).toEqual(["test"]);
  });
});

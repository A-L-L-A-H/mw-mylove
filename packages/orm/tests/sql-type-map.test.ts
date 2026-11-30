import { describe, expect, test } from "bun:test";
import {
  getSqlType,
  sqlTypeForDatetime,
  sqlTypeForMonetary,
} from "../src/sql-type-map.ts";

describe("sql-type-map (W033)", () => {
  test("Monetary maps to numeric with precision and scale", () => {
    const mapping = getSqlType("Monetary");
    expect(mapping.pgType).toBe("numeric");
    expect(mapping.precision).toBe(16);
    expect(mapping.scale).toBe(4);
  });

  test("Monetary allows custom precision and scale", () => {
    const mapping = sqlTypeForMonetary(12, 2);
    expect(mapping.pgType).toBe("numeric");
    expect(mapping.precision).toBe(12);
    expect(mapping.scale).toBe(2);
  });

  test("Datetime maps to timestamptz", () => {
    const mapping = getSqlType("Datetime");
    expect(mapping.pgType).toBe("timestamptz");
  });

  test("sqlTypeForDatetime returns timestamptz", () => {
    const mapping = sqlTypeForDatetime();
    expect(mapping.pgType).toBe("timestamptz");
  });

  test("other field types map correctly", () => {
    expect(getSqlType("Char").pgType).toBe("varchar(255)");
    expect(getSqlType("Text").pgType).toBe("text");
    expect(getSqlType("Integer").pgType).toBe("integer");
    expect(getSqlType("Float").pgType).toBe("double precision");
    expect(getSqlType("Boolean").pgType).toBe("boolean");
    expect(getSqlType("Date").pgType).toBe("date");
    expect(getSqlType("Selection").pgType).toBe("varchar(64)");
    expect(getSqlType("Many2one").pgType).toBe("integer");
    expect(getSqlType("One2many").pgType).toBe("integer");
    expect(getSqlType("Many2many").pgType).toBe("integer");
    expect(getSqlType("Binary").pgType).toBe("bytea");
    expect(getSqlType("Html").pgType).toBe("text");
    expect(getSqlType("Json").pgType).toBe("jsonb");
  });
});

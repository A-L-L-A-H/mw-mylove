import { describe, expect, test } from "bun:test";
import {
  parseOperations,
  parseIrAccessCsv,
  AccessParserError,
} from "../src/ir-access-parser.ts";

describe("ir-access-parser (W063)", () => {
  test("parser reads c r u d operations", () => {
    expect(parseOperations("crud")).toEqual(["c", "r", "u", "d"]);
    expect(parseOperations("r")).toEqual(["r"]);
  });

  test("individual operation tokens parse", () => {
    expect(parseOperations("c")).toEqual(["c"]);
    expect(parseOperations("r")).toEqual(["r"]);
    expect(parseOperations("u")).toEqual(["u"]);
    expect(parseOperations("d")).toEqual(["d"]);
  });

  test("combined token preserves order and dedupes", () => {
    expect(parseOperations("rc")).toEqual(["r", "c"]);
    expect(parseOperations("rrcc")).toEqual(["r", "c"]);
  });

  test("invalid operation token fails with ACCESS_OP_INVALID", () => {
    expect(() => parseOperations("rx")).toThrow(AccessParserError);
    expect(() => parseOperations("rx")).toThrow("ACCESS_OP_INVALID");
    expect(() => parseOperations("x")).toThrow("ACCESS_OP_INVALID");
    expect(() => parseOperations("1")).toThrow("ACCESS_OP_INVALID");
  });

  test("empty token is invalid", () => {
    expect(() => parseOperations("")).toThrow("ACCESS_OP_INVALID");
  });

  test("parses full CSV rows", () => {
    const csv = [
      "model,group,perm",
      "res.partner,base.group_user,crud",
      "sale.order,sale.group_user,ru",
    ].join("\n");

    const rows = parseIrAccessCsv(csv);
    expect(rows).toHaveLength(2);
    expect(rows[0].model).toBe("res.partner");
    expect(rows[0].group).toBe("base.group_user");
    expect(rows[0].operations).toEqual(["c", "r", "u", "d"]);
    expect(rows[1].operations).toEqual(["r", "u"]);
  });

  test("empty CSV rejected", () => {
    expect(() => parseIrAccessCsv("")).toThrow("ACCESS_CSV_EMPTY");
  });

  test("bad header rejected", () => {
    expect(() => parseIrAccessCsv("a,b,c\n1,2,3")).toThrow(
      "ACCESS_CSV_HEADER_INVALID",
    );
  });

  test("invalid perm in row rejected with ACCESS_OP_INVALID", () => {
    const csv = "model,group,perm\nres.partner,g,rx";
    expect(() => parseIrAccessCsv(csv)).toThrow("ACCESS_OP_INVALID");
  });

  test("handles CRLF line endings", () => {
    const csv = "model,group,perm\r\nres.partner,g,r";
    const rows = parseIrAccessCsv(csv);
    expect(rows).toHaveLength(1);
    expect(rows[0].operations).toEqual(["r"]);
  });
});

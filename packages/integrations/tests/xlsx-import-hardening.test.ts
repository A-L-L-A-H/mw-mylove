import { describe, expect, it } from "bun:test";
import {
  validateXlsxImport,
  type XlsxImportPolicy,
  type XlsxSheetInput,
} from "../src/xlsx-import-hardening";

const policy: XlsxImportPolicy = {
  kind: "xlsx.import.policy",
  mappings: [
    { kind: "xlsx.header.mapping", source: "Nama", target: "name" },
    { kind: "xlsx.header.mapping", source: "Email", target: "email" },
  ],
  maxRows: 3,
};

const sheet: XlsxSheetInput = {
  kind: "xlsx.sheet.input",
  headers: ["Nama", "Email"],
  rows: [
    ["Alice", "alice@example.com"],
    ["Bob", "bob@example.com"],
  ],
};

describe("xlsx import hardening", () => {
  it("validates the header mapping", () => {
    const result = validateXlsxImport(sheet, policy);
    expect(result.acceptedTargets).toEqual(["name", "email"]);
    expect(result.rowCount).toBe(2);
  });

  it("rejects a missing mapped header", () => {
    const badSheet: XlsxSheetInput = { ...sheet, headers: ["Nama", "Other"] };
    expect(() => validateXlsxImport(badSheet, policy)).toThrow(
      "XLSX_HEADER_MAPPING_INVALID",
    );
  });

  it("enforces the row count limit", () => {
    const bigSheet: XlsxSheetInput = {
      ...sheet,
      rows: [
        ["A", "a@b.co"],
        ["B", "b@b.co"],
        ["C", "c@b.co"],
        ["D", "d@b.co"],
      ],
    };
    expect(() => validateXlsxImport(bigSheet, policy)).toThrow(
      "XLSX_ROW_LIMIT_EXCEEDED",
    );
  });

  it("rejects an invalid row limit policy", () => {
    expect(() => validateXlsxImport(sheet, { ...policy, maxRows: 0 })).toThrow(
      "XLSX_ROW_LIMIT_INVALID",
    );
  });
});

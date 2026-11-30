import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

const index = readFileSync(
  new URL("../../docs/adr/README.md", import.meta.url),
  "utf8",
);

describe("ADR index", () => {
  test("records canonical ERP blueprint path", () => {
    expect(index).toContain(
      "erp-platform-blueprint-odoo20-v3-advanced-thin.md",
    );
  });
});

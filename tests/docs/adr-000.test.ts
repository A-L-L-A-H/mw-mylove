import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";

const adrPath = path.join(
  import.meta.dir,
  "../../docs/adr/ADR-000-source-of-truth.md",
);
const adr = readFileSync(adrPath, "utf8");

describe("ADR-000 source of truth", () => {
  test("lists V2 as superseded", () => {
    expect(adr).toContain("erp-platform-blueprint-odoo20-v2-advanced-thin.md");
    expect(adr).toMatch(/V2\) — superseded by V3/);
  });

  test("lists V1 as superseded", () => {
    expect(adr).toContain("erp-platform-blueprint-odoo20-v1-advanced-thin.md");
    expect(adr).toMatch(/V1\) — superseded by V3/);
  });

  test("declares the canonical V3 blueprint as the decision", () => {
    expect(adr).toContain("erp-platform-blueprint-odoo20-v3-advanced-thin.md");
  });
});

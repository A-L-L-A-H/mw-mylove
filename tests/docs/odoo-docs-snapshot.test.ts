import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";

const documentationSnapshot = readFileSync(
  path.resolve(import.meta.dir, "../../docs/reference/odoo-docs-snapshot.md"),
  "utf8",
);
const snapshotDate = documentationSnapshot.match(/Snapshot date: `([^`]+)`/);

test("Odoo documentation snapshot records an ISO date", () => {
  expect(snapshotDate?.[1]).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

test("Odoo documentation snapshot includes versioned official URLs", () => {
  expect(documentationSnapshot).toContain(
    "https://www.odoo.com/documentation/20.0/",
  );
});

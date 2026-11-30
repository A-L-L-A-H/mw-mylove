import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";

const sourcePin = readFileSync(
  path.resolve(import.meta.dir, "../../docs/reference/odoo-source-pin.md"),
  "utf8",
);
const pinnedCommit = sourcePin.match(/Pinned commit: `([0-9a-f]{40})`/);

test("Odoo 20 source pin records a full commit SHA", () => {
  expect(pinnedCommit?.[1]).toMatch(/^[0-9a-f]{40}$/);
});

import { describe, expect, test } from "bun:test";
import type { ModuleOperationLedgerEntry } from "../src/operation-ledger.ts";

describe("module operation ledger entry", () => {
  test("records all required operation evidence fields", () => {
    const ledgerEntry: ModuleOperationLedgerEntry = {
      operationId: "install:sales:2026-11-29T08:00:00.000Z",
      inputVersion: "1.2.0",
      targetVersion: "1.3.0",
      checksums: { "schema.sql": "sha256:abc123" },
      migrationIds: ["sales/1.3.0/001-add-order-index"],
      elapsedTimeMs: 842,
      warnings: ["Existing records retained"],
      result: "success",
    };

    expect(Object.keys(ledgerEntry)).toHaveLength(8);
    expect(ledgerEntry).toEqual({
      operationId: "install:sales:2026-11-29T08:00:00.000Z",
      inputVersion: "1.2.0",
      targetVersion: "1.3.0",
      checksums: { "schema.sql": "sha256:abc123" },
      migrationIds: ["sales/1.3.0/001-add-order-index"],
      elapsedTimeMs: 842,
      warnings: ["Existing records retained"],
      result: "success",
    });
  });
});

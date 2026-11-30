import { describe, expect, it } from "bun:test";
import {
  dryRunCsvImport,
  retryFailedRow,
  type CsvImportOptions,
  type CsvRow,
} from "../src/csv-import-hardening";

const options: CsvImportOptions = {
  kind: "csv.import.options",
  requiredColumns: ["name", "email"],
  dryRun: true,
};

const rows: readonly CsvRow[] = [
  { line: 1, cells: ["Alice", "alice@example.com"] },
  { line: 2, cells: ["Bob"] },
  { line: 3, cells: ["Carol", "  "] },
];

describe("csv import hardening", () => {
  it("dry run reports row errors", () => {
    const report = dryRunCsvImport(rows, options);
    expect(report.rowsInspected).toBe(3);
    expect(report.errors.length).toBe(2);
    expect(report.acceptedCount).toBe(1);
  });

  it("reports the failing line and code", () => {
    const report = dryRunCsvImport(rows, options);
    expect(report.errors[0]).toEqual({
      line: 2,
      code: "CSV_COLUMN_COUNT",
      column: 1,
    });
    expect(report.errors[1]).toEqual({
      line: 3,
      code: "CSV_REQUIRED_EMPTY",
      column: 1,
    });
  });

  it("retries failed rows with a stable idempotency key", () => {
    const report = dryRunCsvImport(rows, options);
    const first = retryFailedRow(report.errors[1], "batch-1");
    const second = retryFailedRow(report.errors[1], "batch-1");
    expect(first.status).toBe("retried");
    expect(first.idempotencyKey).toBe(second.idempotencyKey);
  });

  it("rejects a non-dry-run invocation", () => {
    expect(() => dryRunCsvImport(rows, { ...options, dryRun: false })).toThrow(
      "CSV_DRY_RUN_REQUIRED",
    );
  });
});

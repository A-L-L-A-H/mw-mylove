export interface CsvRow {
  readonly line: number;
  readonly cells: readonly string[];
}

export interface CsvImportOptions {
  readonly kind: "csv.import.options";
  readonly requiredColumns: readonly string[];
  readonly dryRun: boolean;
}

export interface CsvRowError {
  readonly line: number;
  readonly code: "CSV_COLUMN_COUNT" | "CSV_REQUIRED_EMPTY";
  readonly column: number;
}

export interface CsvDryRunReport {
  readonly kind: "csv.dry.run.report";
  readonly rowsInspected: number;
  readonly errors: readonly CsvRowError[];
  readonly acceptedCount: number;
}

export interface CsvRetryReceipt {
  readonly kind: "csv.retry.receipt";
  readonly idempotencyKey: string;
  readonly line: number;
  readonly status: "retried";
}

function validateRow(row: CsvRow, options: CsvImportOptions): CsvRowError[] {
  if (row.cells.length !== options.requiredColumns.length) {
    return [
      { line: row.line, code: "CSV_COLUMN_COUNT", column: row.cells.length },
    ];
  }
  const errors: CsvRowError[] = [];
  for (const [index] of options.requiredColumns.entries()) {
    const cell = row.cells[index];
    if (cell.trim().length === 0) {
      errors.push({
        line: row.line,
        code: "CSV_REQUIRED_EMPTY",
        column: index,
      });
    }
  }
  return errors;
}

/**
 * Run a dry-run validation pass over CSV rows and report each failing row.
 */
export function dryRunCsvImport(
  rows: readonly CsvRow[],
  options: CsvImportOptions,
): CsvDryRunReport {
  if (!options.dryRun) {
    throw new Error("CSV_DRY_RUN_REQUIRED");
  }
  const errors = rows.flatMap((row) => validateRow(row, options));
  return Object.freeze({
    kind: "csv.dry.run.report",
    rowsInspected: rows.length,
    errors: Object.freeze(errors),
    acceptedCount: rows.length - errors.length,
  });
}

/**
 * Retry a failed row using a stable idempotency key derived from the row line
 * and the failing column so repeated retries collapse to one receipt.
 */
export function retryFailedRow(
  error: CsvRowError,
  idempotencyScope: string,
): CsvRetryReceipt {
  const idempotencyKey = [
    idempotencyScope,
    String(error.line),
    String(error.column),
    error.code,
  ].join(":");
  return Object.freeze({
    kind: "csv.retry.receipt",
    idempotencyKey,
    line: error.line,
    status: "retried",
  });
}

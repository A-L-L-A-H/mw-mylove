export interface Constraint {
  readonly name: string;
  readonly type: "unique" | "check" | "foreign_key" | "primary_key";
  readonly columns: readonly string[];
  readonly table: string;
  readonly definition?: string;
}

export interface ConstraintViolation extends Error {
  readonly code: string;
  readonly constraintName: string;
  readonly table: string;
  readonly columns: readonly string[];
  readonly detail?: string;
}

export function createConstraintViolation(
  constraintName: string,
  table: string,
  columns: readonly string[],
  detail?: string,
): ConstraintViolation {
  const error = new Error(
    `constraint violation: ${constraintName} on ${table} (${columns.join(", ")})`,
  ) as ConstraintViolation;
  error.name = "ConstraintViolation";
  error.code = "CONSTRAINT_VIOLATION";
  error.constraintName = constraintName;
  error.table = table;
  error.columns = columns;
  error.detail = detail;
  return error;
}

export function isConstraintViolation(
  error: unknown,
): error is ConstraintViolation {
  return (
    error instanceof Error &&
    (error as ConstraintViolation).code === "CONSTRAINT_VIOLATION"
  );
}

export function buildUniqueConstraintName(
  table: string,
  columns: readonly string[],
): string {
  return `uniq_${table}_${columns.join("_")}`;
}

export function buildCheckConstraintName(table: string, name: string): string {
  return `check_${table}_${name}`;
}

export function buildForeignKeyConstraintName(
  table: string,
  columns: readonly string[],
  refTable: string,
): string {
  return `fk_${table}_${columns.join("_")}_${refTable}`;
}

export function parseConstraintError(dbError: {
  message: string;
  constraint?: string;
  table?: string;
  detail?: string;
}): ConstraintViolation | null {
  if (!dbError.constraint) {
    return null;
  }

  return createConstraintViolation(
    dbError.constraint,
    dbError.table ?? "unknown",
    dbError.detail ? [dbError.detail] : ["unknown"],
    dbError.detail,
  );
}

import type { InMemoryStorage } from "./crud-single.ts";
import { compileSelect } from "./domain-sql-compiler.ts";
import type { ModelDescriptor } from "./model-dsl.ts";

export interface Environment {
  readonly user: number | string;
  readonly company: number | string | null;
  readonly context: Record<string, unknown>;
  readonly sudo: boolean;
  readonly auditReason?: string;
}

export interface Recordset<
  _T extends Record<string, unknown> = Record<string, unknown>,
> {
  readonly ids: readonly (number | string)[];
  readonly model: string;
  readonly descriptor: ModelDescriptor;
  readonly storage: InMemoryStorage;
  readonly env: Environment;
  readonly ordering: readonly (number | string)[];
  readonly limit?: number;
  readonly offset?: number;
}

export class RecordsetError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "RecordsetError";
    this.code = code;
  }
}

export function createRecordset<T extends Record<string, unknown>>(
  storage: InMemoryStorage,
  descriptor: ModelDescriptor,
  model: string,
  env: Environment,
  ids: readonly (number | string)[] = [],
  ordering: readonly (number | string)[] = [],
  limit?: number,
  offset?: number,
): Recordset<T> {
  return {
    ids,
    model,
    descriptor,
    storage,
    env,
    ordering: ordering.length > 0 ? ordering : ids,
    limit,
    offset,
  };
}

export function withEnv<T extends Record<string, unknown>>(
  recordset: Recordset<T>,
  env: Partial<Environment>,
): Recordset<T> {
  return {
    ...recordset,
    env: { ...recordset.env, ...env },
  };
}

export function withUser<T extends Record<string, unknown>>(
  recordset: Recordset<T>,
  user: number | string,
): Recordset<T> {
  return withEnv(recordset, { user });
}

export function sudo<T extends Record<string, unknown>>(
  recordset: Recordset<T>,
  auditReason: string,
): Recordset<T> {
  if (!auditReason || auditReason.trim().length === 0) {
    throw new RecordsetError(
      "AUDIT_REASON_REQUIRED",
      "sudo requires audit reason",
    );
  }
  return withEnv(recordset, { sudo: true, auditReason });
}

export function filtered<T extends Record<string, unknown>>(
  recordset: Recordset<T>,
  domain: DomainNode,
): Recordset<T> {
  compileSelect(domain, {
    table: recordset.model,
    allowedColumns: Object.keys(recordset.descriptor.fields),
  });

  const allRecords = recordset.storage.records.get(recordset.model);
  if (!allRecords) {
    return createRecordset(
      recordset.storage,
      recordset.descriptor,
      recordset.model,
      recordset.env,
      [],
    );
  }

  const matchingIds: (number | string)[] = [];
  for (const [id, record] of allRecords) {
    if (evaluateDomainOnRecord(domain, record)) {
      matchingIds.push(id);
    }
  }

  return createRecordset(
    recordset.storage,
    recordset.descriptor,
    recordset.model,
    recordset.env,
    matchingIds,
    matchingIds,
    recordset.limit,
    recordset.offset,
  );
}

export function sorted<T extends Record<string, unknown>>(
  recordset: Recordset<T>,
  orderBy: string,
): Recordset<T> {
  const allRecords = recordset.storage.records.get(recordset.model);
  if (!allRecords) return recordset;

  const records = recordset.ids
    .map((id) => allRecords.get(id))
    .filter((r): r is T => r !== undefined);

  const [field, direction = "ASC"] = orderBy.split(" ");
  const sortedRecords = [...records].sort((a, b) => {
    const aVal = a[field];
    const bVal = b[field];
    if (aVal === bVal) return 0;
    const cmp = aVal < bVal ? -1 : 1;
    return direction.toUpperCase() === "DESC" ? -cmp : cmp;
  });

  const ordering = sortedRecords.map((r) => r.id);
  return createRecordset(
    recordset.storage,
    recordset.descriptor,
    recordset.model,
    recordset.env,
    recordset.ids,
    ordering,
    recordset.limit,
    recordset.offset,
  );
}

export function limited<T extends Record<string, unknown>>(
  recordset: Recordset<T>,
  limit: number,
  offset = 0,
): Recordset<T> {
  if (!Number.isInteger(limit) || limit < 0) {
    throw new RecordsetError(
      "INVALID_LIMIT",
      "Limit must be non-negative integer",
    );
  }
  if (!Number.isInteger(offset) || offset < 0) {
    throw new RecordsetError(
      "INVALID_OFFSET",
      "Offset must be non-negative integer",
    );
  }
  return createRecordset(
    recordset.storage,
    recordset.descriptor,
    recordset.model,
    recordset.env,
    recordset.ids,
    recordset.ordering,
    limit,
    offset,
  );
}

export function first<T extends Record<string, unknown>>(
  recordset: Recordset<T>,
): T | undefined {
  if (recordset.ids.length === 0) return undefined;
  const allRecords = recordset.storage.records.get(recordset.model);
  if (!allRecords) return undefined;
  return allRecords.get(recordset.ids[0]) as T | undefined;
}

export function ensureOne<T extends Record<string, unknown>>(
  recordset: Recordset<T>,
): T {
  if (recordset.ids.length !== 1) {
    throw new RecordsetError(
      "SINGLETON_REQUIRED",
      `Expected exactly one record, got ${recordset.ids.length}`,
    );
  }
  const record = first(recordset);
  if (!record) {
    throw new RecordsetError("NOT_FOUND", "Record not found");
  }
  return record;
}

export function getScalar<T extends Record<string, unknown>, K extends keyof T>(
  recordset: Recordset<T>,
  field: K,
): T[K] {
  const record = ensureOne(recordset);
  return record[field];
}

export function mapped<T extends Record<string, unknown>, R>(
  recordset: Recordset<T>,
  fn: (record: T) => R,
): R[] {
  const allRecords = recordset.storage.records.get(recordset.model);
  if (!allRecords) return [];

  return recordset.ids
    .map((id) => allRecords.get(id))
    .filter((r): r is T => r !== undefined)
    .map(fn);
}

export function exists<T extends Record<string, unknown>>(
  recordset: Recordset<T>,
): boolean {
  return recordset.ids.length > 0;
}

export function count<T extends Record<string, unknown>>(
  recordset: Recordset<T>,
): number {
  return recordset.ids.length;
}

function evaluateDomainOnRecord(
  domain: Record<string, unknown> | readonly unknown[] | null | undefined,
  record: Record<string, unknown>,
): boolean {
  if (typeof domain === "object" && domain !== null && !Array.isArray(domain)) {
    const leaf = domain as { field: string; operator: string; value: unknown };
    const fieldValue = record[leaf.field];
    return evaluateLeaf(fieldValue, leaf.operator, leaf.value);
  }

  if (Array.isArray(domain)) {
    const [op, ...args] = domain;
    if (op === "&") {
      return args.every((arg) => evaluateDomainOnRecord(arg, record));
    }
    if (op === "|") {
      return args.some((arg) => evaluateDomainOnRecord(arg, record));
    }
    if (op === "!" || op === "not") {
      return !evaluateDomainOnRecord(args[0], record);
    }
  }

  return false;
}

function evaluateLeaf(
  fieldValue: unknown,
  operator: string,
  value: unknown,
): boolean {
  switch (operator) {
    case "=": {
      return fieldValue === value;
    }
    case "!=": {
      return fieldValue !== value;
    }
    case ">": {
      return (fieldValue as number) > (value as number);
    }
    case "<": {
      return (fieldValue as number) < (value as number);
    }
    case ">=": {
      return (fieldValue as number) >= (value as number);
    }
    case "<=": {
      return (fieldValue as number) <= (value as number);
    }
    case "in": {
      return (value as unknown[]).includes(fieldValue);
    }
    case "not in": {
      return !(value as unknown[]).includes(fieldValue);
    }
    case "like": {
      return String(fieldValue)
        .toLowerCase()
        .includes(String(value).toLowerCase().replaceAll("%", ""));
    }
    case "ilike": {
      return String(fieldValue)
        .toLowerCase()
        .includes(String(value).toLowerCase().replaceAll("%", ""));
    }
    case "not like": {
      return !String(fieldValue)
        .toLowerCase()
        .includes(String(value).toLowerCase().replaceAll("%", ""));
    }
    case "not ilike": {
      return !String(fieldValue)
        .toLowerCase()
        .includes(String(value).toLowerCase().replaceAll("%", ""));
    }
    default: {
      return false;
    }
  }
}

export class JsonLoaderError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "JsonLoaderError";
  }
}

export interface SchemaDescriptor {
  readonly fields: readonly string[];
}

export interface StructuredRecord {
  readonly id: string;
  readonly model: string;
  readonly fields: Record<string, unknown>;
  readonly children?: StructuredRecord[];
}

const FIELD_NAME_PATTERN = /^[a-z][a-z0-9_]*$/;

function validateRecord(
  record: unknown,
  schema: SchemaDescriptor,
  sourcePath: string,
): asserts record is StructuredRecord {
  if (typeof record !== "object" || record === null || Array.isArray(record)) {
    throw new JsonLoaderError(
      "RECORD_OBJECT_INVALID",
      `RECORD_OBJECT_INVALID: record must be an object: ${sourcePath}`,
    );
  }
  const candidate = record as Record<string, unknown>;
  if (typeof candidate.id !== "string" || !candidate.id) {
    throw new JsonLoaderError(
      "RECORD_ID_REQUIRED",
      `RECORD_ID_REQUIRED: record needs a non-empty id: ${sourcePath}`,
    );
  }
  if (typeof candidate.model !== "string" || !candidate.model) {
    throw new JsonLoaderError(
      "RECORD_MODEL_REQUIRED",
      `RECORD_MODEL_REQUIRED: record needs a non-empty model: ${sourcePath}`,
    );
  }
  const fields = candidate.fields;
  if (typeof fields !== "object" || fields === null || Array.isArray(fields)) {
    throw new JsonLoaderError(
      "RECORD_FIELDS_INVALID",
      `RECORD_FIELDS_INVALID: fields must be an object: ${sourcePath}`,
    );
  }
  for (const fieldName of Object.keys(fields)) {
    if (!FIELD_NAME_PATTERN.test(fieldName)) {
      throw new JsonLoaderError(
        "FIELD_NAME_INVALID",
        `FIELD_NAME_INVALID: invalid field name: ${fieldName}`,
      );
    }
    if (!schema.fields.includes(fieldName)) {
      throw new JsonLoaderError(
        "FIELD_NOT_IN_SCHEMA",
        `FIELD_NOT_IN_SCHEMA: field not declared in schema: ${fieldName}`,
      );
    }
  }
  for (const child of (candidate.children ?? []) as unknown[]) {
    validateRecord(child, schema, sourcePath);
  }
}

export interface RowInsert {
  readonly externalId: string;
  readonly model: string;
  readonly parentExternalId: string | null;
  readonly values: Record<string, unknown>;
}

/** Flattens a structured record tree into ordered row inserts, children after parents. */
export function flattenStructured(record: StructuredRecord): RowInsert[] {
  const rows: RowInsert[] = [
    {
      externalId: record.id,
      model: record.model,
      parentExternalId: null,
      values: { ...record.fields },
    },
  ];
  for (const child of record.children ?? []) {
    for (const row of flattenStructured(child)) {
      rows.push({
        ...row,
        parentExternalId: row.parentExternalId ?? record.id,
      });
    }
  }
  return rows;
}

export class JsonRecordStore {
  private readonly rows = new Map<string, RowInsert>();

  load(
    rawJson: string,
    schema: SchemaDescriptor,
    sourcePath: string,
  ): RowInsert[] {
    let parsed: unknown;
    try {
      parsed = JSON.parse(rawJson);
    } catch {
      throw new JsonLoaderError(
        "JSON_INVALID",
        `JSON_INVALID: not valid JSON: ${sourcePath}`,
      );
    }
    validateRecord(parsed, schema, sourcePath);
    const rowInserts = flattenStructured(parsed);
    for (const row of rowInserts) {
      this.rows.set(row.externalId, row);
    }
    return rowInserts;
  }

  get(externalId: string): RowInsert {
    const row = this.rows.get(externalId);
    if (!row) {
      throw new JsonLoaderError(
        "RECORD_NOT_FOUND",
        `RECORD_NOT_FOUND: no record with external id: ${externalId}`,
      );
    }
    return row;
  }
}

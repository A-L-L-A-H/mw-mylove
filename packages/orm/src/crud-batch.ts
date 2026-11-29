import type { InMemoryStorage } from "./crud-single.ts";
import { createRecord, readRecord } from "./crud-single.ts";
import type { ModelDescriptor } from "./model-dsl.ts";

export interface BatchCreateResult {
  readonly ids: readonly (number | string)[];
  readonly count: number;
}

export interface BatchWriteResult {
  readonly updated: readonly (number | string)[];
  readonly count: number;
}

export interface BatchUnlinkResult {
  readonly deleted: readonly (number | string)[];
  readonly count: number;
}

export class CrudBatchError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "CrudBatchError";
    this.code = code;
  }
}

export function batchCreate(
  storage: InMemoryStorage,
  _descriptor: ModelDescriptor,
  modelName: string,
  valuesList: readonly Record<string, unknown>[],
): BatchCreateResult {
  const ids: (number | string)[] = [];
  for (const values of valuesList) {
    const record = createRecord(storage, _descriptor, modelName, values);
    ids.push(record.id);
  }
  return { ids, count: ids.length };
}

export function batchWrite(
  storage: InMemoryStorage,
  modelName: string,
  updates: readonly (readonly [number | string, Record<string, unknown>])[],
): BatchWriteResult {
  const updatedIds: (number | string)[] = [];
  for (const [id, values] of updates) {
    const updated = readRecord(storage, modelName, id);
    if (updated) {
      // Apply the update
      const modelRecords = storage.records.get(modelName);
      if (modelRecords) {
        const newRecord = { ...updated, ...values };
        modelRecords.set(id, newRecord);
        updatedIds.push(id);
      }
    }
  }
  return { updated: updatedIds, count: updatedIds.length };
}

export function batchUnlink(
  storage: InMemoryStorage,
  modelName: string,
  ids: readonly (number | string)[],
): BatchUnlinkResult {
  const modelRecords = storage.records.get(modelName);
  if (!modelRecords) return { deleted: [], count: 0 };
  const deleted: (number | string)[] = [];
  for (const id of ids) {
    if (modelRecords.delete(id)) deleted.push(id);
  }
  return { deleted, count: deleted.length };
}

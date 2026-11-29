import type { ModelDescriptor } from "./model-dsl.ts";

export interface RecordData {
  readonly id: number | string;
  readonly [key: string]: unknown;
}

export interface CreateResult {
  readonly id: number | string;
  readonly [key: string]: unknown;
}

export interface UnlinkResult {
  readonly count: number;
}

export class CrudSingleError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "CrudSingleError";
    this.code = code;
  }
}

export interface InMemoryStorage {
  readonly records: Map<string, Map<number | string, RecordData>>;
  readonly sequences: Map<string, number>;
}

export function createInMemoryStorage(): InMemoryStorage {
  return {
    records: new Map(),
    sequences: new Map(),
  };
}

export function getNextId(storage: InMemoryStorage, modelName: string): number {
  const current = storage.sequences.get(modelName) ?? 0;
  const next = current + 1;
  storage.sequences.set(modelName, next);
  return next;
}

export function ensureModelStorage(
  storage: InMemoryStorage,
  modelName: string,
): Map<number | string, RecordData> {
  let modelRecords = storage.records.get(modelName);
  if (!modelRecords) {
    modelRecords = new Map();
    storage.records.set(modelName, modelRecords);
  }
  return modelRecords;
}

export function createRecord(
  storage: InMemoryStorage,
  _descriptor: ModelDescriptor,
  modelName: string,
  values: Record<string, unknown>,
): CreateResult {
  const modelRecords = ensureModelStorage(storage, modelName);
  const id = getNextId(storage, modelName);
  const record: RecordData = { id, ...values };
  modelRecords.set(id, record);
  return record;
}

export function readRecord(
  storage: InMemoryStorage,
  modelName: string,
  id: number | string,
): RecordData | undefined {
  const modelRecords = storage.records.get(modelName);
  if (!modelRecords) return undefined;
  return modelRecords.get(id);
}

export function writeRecord(
  storage: InMemoryStorage,
  modelName: string,
  id: number | string,
  values: Record<string, unknown>,
): RecordData | undefined {
  const modelRecords = storage.records.get(modelName);
  if (!modelRecords) return undefined;
  const existing = modelRecords.get(id);
  if (!existing) return undefined;
  const updated: RecordData = { ...existing, ...values };
  modelRecords.set(id, updated);
  return updated;
}

export function unlinkRecord(
  storage: InMemoryStorage,
  modelName: string,
  id: number | string,
): UnlinkResult {
  const modelRecords = storage.records.get(modelName);
  if (!modelRecords) return { count: 0 };
  const deleted = modelRecords.delete(id);
  return { count: deleted ? 1 : 0 };
}

export function unlinkRecords(
  storage: InMemoryStorage,
  modelName: string,
  ids: readonly (number | string)[],
): UnlinkResult {
  const modelRecords = storage.records.get(modelName);
  if (!modelRecords) return { count: 0 };
  let count = 0;
  for (const id of ids) {
    if (modelRecords.delete(id)) count++;
  }
  return { count };
}

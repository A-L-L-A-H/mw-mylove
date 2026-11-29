import { InMemoryStorage, createRecord, readRecord, unlinkRecord } from "./crud-single.ts";
import { RelationCommand, RelationFieldDescriptor } from "./relation-fields.ts";

export class RelationCommandsError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "RelationCommandsError";
    this.code = code;
  }
}

export function executeLink(
  storage: InMemoryStorage,
  sourceModel: string,
  sourceId: number | string,
  fieldName: string,
  targetIds: readonly (number | string)[],
): { readonly changed: boolean } {
  const record = readRecord(storage, sourceModel, sourceId);
  if (!record) return { changed: false };

  const modelRecords = storage.records.get(sourceModel);
  if (!modelRecords) return { changed: false };

  const updated = { ...record, [fieldName]: targetIds[0] };
  modelRecords.set(sourceId, updated);
  return { changed: true };
}

export function executeUnlink(
  storage: InMemoryStorage,
  sourceModel: string,
  sourceId: number | string,
  fieldName: string,
): { readonly changed: boolean } {
  const record = readRecord(storage, sourceModel, sourceId);
  if (!record) return { changed: false };

  const modelRecords = storage.records.get(sourceModel);
  if (!modelRecords) return { changed: false };

  const updated = { ...record, [fieldName]: null };
  modelRecords.set(sourceId, updated);
  return { changed: true };
}

export function executeDelete(
  storage: InMemoryStorage,
  targetModel: string,
  targetIds: readonly (number | string)[],
  onDelete: "cascade" | "restrict" | "set null",
  inverseField?: string,
  sourceModel?: string,
  sourceId?: number | string,
): { readonly deleted: number } {
  if (onDelete === "restrict" && inverseField && sourceModel && sourceId) {
    const sourceRecords = storage.records.get(sourceModel);
    if (sourceRecords) {
      for (const [, record] of sourceRecords) {
        if (record[inverseField] === targetIds[0]) {
          throw new RelationCommandsError(
            "RESTRICT_DELETE",
            `Cannot delete ${targetModel} record: referenced by ${sourceModel} via ${inverseField}`,
          );
        }
      }
    }
  }

  let deleted = 0;
  for (const id of targetIds) {
    const result = unlinkRecord(storage, targetModel, id);
    deleted += result.count;
  }

  if (onDelete === "cascade" && inverseField && sourceModel && sourceId) {
    const sourceRecords = storage.records.get(sourceModel);
    if (sourceRecords) {
      for (const [id, record] of sourceRecords) {
        if (record[inverseField] === sourceId) {
          unlinkRecord(storage, sourceModel, id);
        }
      }
    }
  }

  if (onDelete === "set null" && inverseField && sourceModel && sourceId) {
    const sourceRecords = storage.records.get(sourceModel);
    if (sourceRecords) {
      for (const [id, record] of sourceRecords) {
        if (record[inverseField] === sourceId) {
          const updated = { ...record, [inverseField]: null };
          sourceRecords.set(id, updated);
        }
      }
    }
  }

  return { deleted };
}

export function executeClear(
  storage: InMemoryStorage,
  sourceModel: string,
  sourceId: number | string,
  fieldName: string,
  relationTable: string,
  inverseField?: string,
  comodel?: string,
): { readonly changed: boolean } {
  const relationRecords = storage.records.get(relationTable);
  if (!relationRecords) return { changed: false };

  const sourceKey = sourceModel.split(".").pop() + "_id";
  let changed = false;
  for (const [id, record] of relationRecords) {
    if (record[sourceKey] === sourceId) {
      relationRecords.delete(id);
      changed = true;
    }
  }

  if (changed && inverseField && comodel) {
    const targetRecords = storage.records.get(comodel);
    if (targetRecords) {
      for (const [id, record] of targetRecords) {
        if (record[inverseField] === sourceId) {
          const updated = { ...record, [inverseField]: null };
          targetRecords.set(id, updated);
        }
      }
    }
  }

  return { changed };
}
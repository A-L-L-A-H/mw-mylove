import type { InMemoryStorage } from "./crud-single.ts";
import { readRecord } from "./crud-single.ts";
import type { ModelDescriptor } from "./model-dsl.ts";

export interface RelationFieldDescriptor {
  readonly type: "Many2one" | "One2many" | "Many2many";
  readonly comodel: string;
  readonly inverseName?: string;
  readonly relationTable?: string;
  readonly onDelete?: "cascade" | "restrict" | "set null";
}

export interface RelationCommand {
  readonly command: "LINK" | "UNLINK" | "DELETE" | "CLEAR";
  readonly relation: string;
  readonly targetIds: readonly (number | string)[];
}

export class RelationFieldsError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "RelationFieldsError";
    this.code = code;
  }
}

export function resolveMany2one(
  storage: InMemoryStorage,
  sourceModel: string,
  sourceId: number | string,
  fieldName: string,
  _descriptor: ModelDescriptor,
): number | string | undefined {
  const record = readRecord(storage, sourceModel, sourceId);
  if (!record) return undefined;
  return record[fieldName] as number | string | undefined;
}

export function resolveOne2many(
  storage: InMemoryStorage,
  sourceModel: string,
  sourceId: number | string,
  fieldName: string,
  inverseField: string,
  comodel: string,
): readonly (number | string)[] {
  const targetRecords = storage.records.get(comodel);
  if (!targetRecords) return [];
  const result: (number | string)[] = [];
  for (const [id, record] of targetRecords) {
    if (record[inverseField] === sourceId) {
      result.push(id);
    }
  }
  return result;
}

export function resolveMany2many(
  storage: InMemoryStorage,
  sourceModel: string,
  sourceId: number | string,
  fieldName: string,
  relationTable: string,
  _descriptor: ModelDescriptor,
): readonly (number | string)[] {
  // For in-memory storage, we store the relation in a special table
  const relationRecords = storage.records.get(relationTable);
  if (!relationRecords) return [];
  const result: (number | string)[] = [];
  for (const [, record] of relationRecords) {
    if (record[sourceModel] === sourceId) {
      result.push(record[fieldName]);
    }
  }
  return result;
}

export function applyRelationCommand(
  storage: InMemoryStorage,
  sourceModel: string,
  sourceId: number | string,
  command: RelationCommand,
): { readonly changed: boolean } {
  // Simplified implementation for in-memory storage
  const record = readRecord(storage, sourceModel, sourceId);
  if (!record) return { changed: false };

  // For Many2one LINK
  if (command.command === "LINK" && command.targetIds.length === 1) {
    const modelRecords = storage.records.get(sourceModel);
    if (modelRecords) {
      const updated = { ...record, [command.relation]: command.targetIds[0] };
      modelRecords.set(sourceId, updated);
      return { changed: true };
    }
  }

  // For Many2one UNLINK
  if (command.command === "UNLINK" && command.targetIds.length === 1) {
    const modelRecords = storage.records.get(sourceModel);
    if (modelRecords) {
      const updated = { ...record, [command.relation]: null };
      modelRecords.set(sourceId, updated);
      return { changed: true };
    }
  }

  return { changed: false };
}

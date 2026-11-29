import { generateDefaultViews } from "./auto-view-generator.ts";
import { parseViewDescriptor, type ViewDescriptor } from "./view-descriptor-parser.ts";
import type { ViewModelDefinition } from "./view-validator.ts";

export interface ViewOverride {
  readonly view_key: string;
  readonly descriptor: ViewDescriptor;
}

export interface GeneratedViewLineageRow {
  readonly view_key: string;
  readonly generator_version: string;
  readonly source_model_hash: string;
  readonly generated_descriptor: ViewDescriptor;
  readonly custom_descriptor?: ViewDescriptor;
}

const FNV_OFFSET = 14695981039346656037n;
const FNV_PRIME = 1099511628211n;
const HASH_MASK = 0xffffffffffffffffn;

function stableSerialize(input: unknown): string {
  if (input === null || typeof input !== "object") {
    return JSON.stringify(input) ?? "undefined";
  }
  if (Array.isArray(input)) {
    return `[${input.map((entry) => stableSerialize(entry)).join(",")}]`;
  }
  const record = input as Readonly<Record<string, unknown>>;
  const keys = Object.keys(record).sort();
  const parts = keys.map((key) => `${JSON.stringify(key)}:${stableSerialize(record[key])}`);
  return `{${parts.join(",")}}`;
}

function hashText(text: string): string {
  let hash = FNV_OFFSET;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= BigInt(text.charCodeAt(index));
    hash = (hash * FNV_PRIME) & HASH_MASK;
  }
  return hash.toString(16).padStart(16, "0");
}

function computeSourceModelHash(model: ViewModelDefinition): string {
  return hashText(stableSerialize({ name: model.name, fields: model.fields }));
}

export function createViewLineage(
  model: ViewModelDefinition,
  generatorVersion: string,
  overrides: readonly ViewOverride[] = [],
): readonly GeneratedViewLineageRow[] {
  const sourceModelHash = computeSourceModelHash(model);
  const rows = generateDefaultViews(model).map((generatedView) => {
    const override = overrides.find((candidate) => candidate.view_key === generatedView.name);
    return {
      view_key: generatedView.name,
      generator_version: generatorVersion,
      source_model_hash: sourceModelHash,
      generated_descriptor: parseViewDescriptor(generatedView.arch),
      ...(override === undefined ? {} : { custom_descriptor: override.descriptor }),
    };
  });
  return Object.freeze(rows);
}

export function regenerateViewLineage(
  previousRows: readonly GeneratedViewLineageRow[],
  model: ViewModelDefinition,
  generatorVersion: string,
): readonly GeneratedViewLineageRow[] {
  const overrides: ViewOverride[] = [];
  for (const previousRow of previousRows) {
    if (previousRow.custom_descriptor !== undefined) {
      overrides.push({
        view_key: previousRow.view_key,
        descriptor: previousRow.custom_descriptor,
      });
    }
  }
  return createViewLineage(model, generatorVersion, overrides);
}

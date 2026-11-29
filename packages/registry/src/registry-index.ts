import type { ModelFieldRegistry } from "./model-field-registry.ts";

export interface RegistryIndex {
  readonly byName: ReadonlyMap<string, unknown>;
}

export function createRegistryIndex(
  registry: ModelFieldRegistry,
): RegistryIndex {
  const byName = new Map<string, unknown>();

  for (const [modelName, descriptor] of registry.models) {
    byName.set(modelName, descriptor);
  }

  return {
    byName,
  };
}

export function lookupModel(index: RegistryIndex, modelName: string): unknown {
  return index.byName.get(modelName);
}

export function hasModelInIndex(
  index: RegistryIndex,
  modelName: string,
): boolean {
  return index.byName.has(modelName);
}

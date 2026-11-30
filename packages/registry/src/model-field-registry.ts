import type { ModelDescriptor } from "@mw/orm";

export class ModelFieldRegistryError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "ModelFieldRegistryError";
    this.code = code;
  }
}

export interface ModelFieldRegistry {
  readonly models: ReadonlyMap<string, ModelDescriptor>;
  readonly fieldIndex: ReadonlyMap<string, ReadonlySet<string>>;
}

export function buildModelFieldRegistry(
  descriptors: readonly ModelDescriptor[],
): ModelFieldRegistry {
  const models = new Map<string, ModelDescriptor>();
  const fieldIndex = new Map<string, ReadonlySet<string>>();

  for (const descriptor of descriptors) {
    if (models.has(descriptor.name)) {
      throw new ModelFieldRegistryError(
        "DUPLICATE_MODEL",
        `Duplicate model name: ${descriptor.name}`,
      );
    }

    const fieldNames = new Set<string>();
    for (const fieldName of Object.keys(descriptor.fields)) {
      if (fieldNames.has(fieldName)) {
        throw new ModelFieldRegistryError(
          "DUPLICATE_FIELD",
          `Duplicate field name "${fieldName}" in model "${descriptor.name}"`,
        );
      }
      fieldNames.add(fieldName);
    }

    models.set(descriptor.name, descriptor);
    fieldIndex.set(descriptor.name, fieldNames);
  }

  return {
    models,
    fieldIndex,
  };
}

export function getModelFields(
  registry: ModelFieldRegistry,
  modelName: string,
): ReadonlySet<string> | undefined {
  return registry.fieldIndex.get(modelName);
}

export function hasModel(
  registry: ModelFieldRegistry,
  modelName: string,
): boolean {
  return registry.models.has(modelName);
}

import type { AccessEvaluator } from "../../access/src/ir-access-evaluator.ts";
import type {
  FieldDescriptor,
  ModelDescriptor,
} from "../../orm/src/model-dsl.ts";
import type { ModelFieldRegistry } from "../../registry/src/model-field-registry.ts";

export interface MetadataFieldPolicy {
  readonly canRead: (
    modelName: string,
    fieldName: string,
    userGroups: readonly string[],
  ) => boolean;
}

export function getModelMetadata(
  registry: ModelFieldRegistry,
  accessEvaluator: AccessEvaluator,
  fieldPolicy: MetadataFieldPolicy,
  modelName: string,
  userGroups: readonly string[],
): ModelDescriptor {
  const descriptor = registry.models.get(modelName);
  if (descriptor === undefined) {
    throw new Error(`Unknown model: ${modelName}`);
  }

  if (!accessEvaluator.check(modelName, "r", userGroups)) {
    throw new Error(
      `ACCESS_DENIED: read denied on ${modelName} for groups [${userGroups.join(", ")}]`,
    );
  }

  const fields: Record<string, FieldDescriptor> = {};
  for (const [fieldName, fieldDescriptor] of Object.entries(
    descriptor.fields,
  )) {
    if (fieldPolicy.canRead(modelName, fieldName, userGroups)) {
      fields[fieldName] = fieldDescriptor;
    }
  }

  return {
    ...descriptor,
    fields,
  };
}

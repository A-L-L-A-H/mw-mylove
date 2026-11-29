import type { AccessEvaluator } from "../../access/src/ir-access-evaluator.ts";
import type {
  FieldDescriptor,
  ModelDescriptor,
} from "../../orm/src/model-dsl.ts";
import type { ModelFieldRegistry } from "../../registry/src/model-field-registry.ts";

export interface FieldMetadata {
  readonly name: string;
  readonly type: FieldDescriptor["type"];
  readonly label: string | undefined;
  readonly help: string | undefined;
}

export interface FieldsGetResult {
  readonly model: ModelDescriptor;
  readonly fields: Record<string, FieldMetadata>;
}

export function fieldsGet(
  registry: ModelFieldRegistry,
  accessEvaluator: AccessEvaluator,
  fieldPolicy: {
    readonly canRead: (
      modelName: string,
      fieldName: string,
      userGroups: readonly string[],
    ) => boolean;
  },
  modelName: string,
  userGroups: readonly string[],
): FieldsGetResult {
  const descriptor = registry.models.get(modelName);
  if (descriptor === undefined) {
    throw new Error(`Unknown model: ${modelName}`);
  }

  if (!accessEvaluator.check(modelName, "r", userGroups)) {
    throw new Error(
      `ACCESS_DENIED: read denied on ${modelName} for groups [${userGroups.join(
        ", ",
      )}]`,
    );
  }

  const fields: Record<string, FieldMetadata> = {};
  for (const [fieldName, fieldDescriptor] of Object.entries(
    descriptor.fields,
  )) {
    if (fieldPolicy.canRead(modelName, fieldName, userGroups)) {
      fields[fieldName] = {
        name: fieldName,
        type: fieldDescriptor.type,
        label: fieldDescriptor.options.label,
        help: fieldDescriptor.options.help,
      };
    }
  }

  return { model: descriptor, fields };
}

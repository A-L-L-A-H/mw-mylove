export type FieldType = "Char" | "Text" | "Many2one" | "One2many";

export interface FieldDefinition {
  readonly type: FieldType;
  readonly required?: boolean;
  readonly relatedModel?: string;
  readonly inverseField?: string;
}

export interface ModelDefinition {
  readonly name: string;
  readonly fields: Readonly<Record<string, FieldDefinition>>;
}

export function Char(
  options: Omit<FieldDefinition, "type"> = {},
): FieldDefinition {
  return { ...options, type: "Char" };
}

export function Text(
  options: Omit<FieldDefinition, "type"> = {},
): FieldDefinition {
  return { ...options, type: "Text" };
}

export function Many2one(
  relatedModel: string,
  options: Omit<FieldDefinition, "type" | "relatedModel"> = {},
): FieldDefinition {
  return { ...options, relatedModel, type: "Many2one" };
}

export function One2many(
  relatedModel: string,
  inverseField: string,
  options: Omit<FieldDefinition, "type" | "relatedModel" | "inverseField"> = {},
): FieldDefinition {
  return { ...options, relatedModel, inverseField, type: "One2many" };
}

export function model(definition: ModelDefinition): ModelDefinition {
  return definition;
}

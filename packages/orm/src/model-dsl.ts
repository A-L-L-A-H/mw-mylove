export type FieldType =
  | "Char"
  | "Text"
  | "Integer"
  | "Float"
  | "Boolean"
  | "Date"
  | "Datetime"
  | "Monetary"
  | "Selection"
  | "Many2one"
  | "One2many"
  | "Many2many"
  | "Binary"
  | "Html"
  | "Json";

export interface FieldOptions {
  readonly label?: string;
  readonly required?: boolean;
  readonly readonly?: boolean;
  readonly index?: boolean;
  readonly unique?: boolean;
  readonly store?: boolean;
  readonly default?: unknown;
  readonly maxLength?: number;
  readonly precision?: number;
  readonly scale?: number;
  readonly selection?: readonly (readonly [string, string])[];
  readonly comodel?: string;
  readonly inverseName?: string;
  readonly relationTable?: string;
  readonly onDelete?: "cascade" | "restrict" | "set null";
  readonly compute?: string;
  readonly depends?: readonly string[];
  readonly related?: string;
  readonly inverse?: string;
  readonly search?: string;
  readonly checkCompany?: boolean;
}

export interface FieldDescriptor {
  readonly type: FieldType;
  readonly options: FieldOptions;
}

export type FieldShorthand = FieldType | FieldDescriptor;

export interface ModelConstraint {
  readonly name: string;
  readonly kind: "unique" | "check";
  readonly fields?: readonly string[];
  readonly expression?: string;
  readonly message: string;
}

export interface ModelDefinitionInput {
  readonly name: string;
  readonly description?: string;
  readonly inherit?: string | readonly string[];
  readonly table?: string;
  readonly fields: Readonly<Record<string, FieldShorthand>>;
  readonly constraints?: readonly ModelConstraint[];
}

export interface ModelDescriptor {
  readonly name: string;
  readonly description: string;
  readonly inherit: readonly string[];
  readonly table?: string;
  readonly fields: Readonly<Record<string, FieldDescriptor>>;
  readonly constraints: readonly ModelConstraint[];
}

const VALID_MODEL_NAME = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)*$/;

export class ModelDslError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "ModelDslError";
    this.code = code;
  }
}

export function field(type: FieldType, options: FieldOptions = {}): FieldDescriptor {
  return {
    type,
    options: { ...options },
  };
}

export const fields = {
  Char: (options?: FieldOptions): FieldDescriptor => field("Char", options),
  Text: (options?: FieldOptions): FieldDescriptor => field("Text", options),
  Integer: (options?: FieldOptions): FieldDescriptor => field("Integer", options),
  Float: (options?: FieldOptions): FieldDescriptor => field("Float", options),
  Boolean: (options?: FieldOptions): FieldDescriptor => field("Boolean", options),
  Date: (options?: FieldOptions): FieldDescriptor => field("Date", options),
  Datetime: (options?: FieldOptions): FieldDescriptor => field("Datetime", options),
  Monetary: (options?: FieldOptions): FieldDescriptor => field("Monetary", options),
  Selection: (options?: FieldOptions): FieldDescriptor => field("Selection", options),
  Many2one: (comodel: string, options?: FieldOptions): FieldDescriptor =>
    field("Many2one", { ...options, comodel }),
  One2many: (
    comodel: string,
    inverseName: string,
    options?: FieldOptions,
  ): FieldDescriptor => field("One2many", { ...options, comodel, inverseName }),
  Many2many: (comodel: string, options?: FieldOptions): FieldDescriptor =>
    field("Many2many", { ...options, comodel }),
  Binary: (options?: FieldOptions): FieldDescriptor => field("Binary", options),
  Html: (options?: FieldOptions): FieldDescriptor => field("Html", options),
  Json: (options?: FieldOptions): FieldDescriptor => field("Json", options),
} as const;

export function normalizeFieldShorthand(spec: FieldShorthand): FieldDescriptor {
  if (typeof spec === "string") {
    return field(spec);
  }
  return {
    type: spec.type,
    options: { ...spec.options },
  };
}

export function defineModel(input: ModelDefinitionInput): ModelDescriptor {
  if (!input.name || !VALID_MODEL_NAME.test(input.name)) {
    throw new ModelDslError(
      "INVALID_MODEL_NAME",
      `Invalid model name "${input.name}": must be lowercase dot-separated identifiers starting with a letter`,
    );
  }

  const normalizedFields: Record<string, FieldDescriptor> = {};
  for (const [fieldName, spec] of Object.entries(input.fields)) {
    normalizedFields[fieldName] = normalizeFieldShorthand(spec);
  }

  const inheritList =
    input.inherit === undefined
      ? []
      : typeof input.inherit === "string"
        ? [input.inherit]
        : [...input.inherit];

  return {
    name: input.name,
    description: input.description ?? input.name,
    inherit: inheritList,
    ...(input.table === undefined ? {} : { table: input.table }),
    fields: normalizedFields,
    constraints: input.constraints ? [...input.constraints] : [],
  };
}

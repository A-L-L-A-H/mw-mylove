export type FieldType =
  | "char"
  | "text"
  | "integer"
  | "float"
  | "boolean"
  | "date"
  | "datetime"
  | "monetary"
  | "selection"
  | "many2one"
  | "one2many"
  | "many2many"
  | "binary"
  | "html"
  | "json";

export interface FieldOptions {
  readonly help?: string;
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

export type FieldShorthand = FieldDescriptor | string;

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

const FIELD_TYPE_ALIASES: Record<string, FieldType> = {
  Char: "char",
  TEXT: "text",
  Text: "text",
  INTEGER: "integer",
  Integer: "integer",
  FLOAT: "float",
  Float: "float",
  BOOLEAN: "boolean",
  Boolean: "boolean",
  DATE: "date",
  Date: "date",
  DATETIME: "datetime",
  Datetime: "datetime",
  MONETARY: "monetary",
  Monetary: "monetary",
  SELECTION: "selection",
  Selection: "selection",
  MANY2ONE: "many2one",
  Many2one: "many2one",
  ONE2MANY: "one2many",
  One2many: "one2many",
  MANY2MANY: "many2many",
  Many2many: "many2many",
  BINARY: "binary",
  Binary: "binary",
  HTML: "html",
  Html: "html",
  JSON: "json",
  Json: "json",
};

export class ModelDslError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "ModelDslError";
    this.code = code;
  }
}

function toFieldType(input: string): FieldType {
  const normalized = FIELD_TYPE_ALIASES[input];
  if (!normalized) {
    throw new ModelDslError(
      "INVALID_FIELD_TYPE",
      `Unknown field type "${input}". Valid types: ${Object.keys(FIELD_TYPE_ALIASES).join(", ")}`,
    );
  }
  return normalized;
}

export function field(
  type: FieldType,
  options: FieldOptions = {},
): FieldDescriptor {
  return {
    type,
    options: { ...options },
  };
}

export const fields = {
  char: (options?: FieldOptions): FieldDescriptor => field("char", options),
  text: (options?: FieldOptions): FieldDescriptor => field("text", options),
  integer: (options?: FieldOptions): FieldDescriptor =>
    field("integer", options),
  float: (options?: FieldOptions): FieldDescriptor => field("float", options),
  boolean: (options?: FieldOptions): FieldDescriptor =>
    field("boolean", options),
  date: (options?: FieldOptions): FieldDescriptor => field("date", options),
  datetime: (options?: FieldOptions): FieldDescriptor =>
    field("datetime", options),
  monetary: (options?: FieldOptions): FieldDescriptor =>
    field("monetary", options),
  selection: (options?: FieldOptions): FieldDescriptor =>
    field("selection", options),
  many2one: (comodel: string, options?: FieldOptions): FieldDescriptor =>
    field("many2one", { ...options, comodel }),
  one2many: (
    comodel: string,
    inverseName: string,
    options?: FieldOptions,
  ): FieldDescriptor => field("one2many", { ...options, comodel, inverseName }),
  many2many: (comodel: string, options?: FieldOptions): FieldDescriptor =>
    field("many2many", { ...options, comodel }),
  binary: (options?: FieldOptions): FieldDescriptor => field("binary", options),
  html: (options?: FieldOptions): FieldDescriptor => field("html", options),
  json: (options?: FieldOptions): FieldDescriptor => field("json", options),
} as const;

export function normalizeFieldShorthand(spec: FieldShorthand): FieldDescriptor {
  if (typeof spec === "string") {
    return field(toFieldType(spec));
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
      `Invalid model name "${input.name}": must be lowercase dot-separated ` +
        `identifiers starting with a letter`,
    );
  }

  if (/^\d/.test(input.name)) {
    throw new ModelDslError(
      "INVALID_MODEL_NAME",
      `Invalid model name "${input.name}": must not start with a digit`,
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

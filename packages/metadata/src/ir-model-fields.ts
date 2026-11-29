export class FieldMetadataError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = "FieldMetadataError";
    this.code = code;
  }
}

export interface SelectionOption {
  readonly value: string;
  readonly label: string;
}

export interface FieldMetadata {
  readonly modelName: string;
  readonly name: string;
  readonly type: string;
  readonly label: string;
  readonly help?: string;
  readonly required: boolean;
  readonly selection?: readonly SelectionOption[];
  readonly relation?: string;
}

export class FieldMetadataStore {
  readonly #fields = new Map<string, FieldMetadata>();

  static #key(modelName: string, fieldName: string): string {
    return `${modelName}.${fieldName}`;
  }

  define(field: FieldMetadata): void {
    const key = FieldMetadataStore.#key(field.modelName, field.name);
    if (this.#fields.has(key)) {
      throw new FieldMetadataError(
        "FIELD_EXISTS",
        `Field ${key} already defined`,
      );
    }
    if (field.type === "selection" && !field.selection) {
      throw new FieldMetadataError(
        "SELECTION_REQUIRED",
        `Selection field ${key} requires selection metadata`,
      );
    }
    this.#fields.set(key, field);
  }

  get(modelName: string, fieldName: string): FieldMetadata | undefined {
    return this.#fields.get(FieldMetadataStore.#key(modelName, fieldName));
  }

  listForModel(modelName: string): FieldMetadata[] {
    return [...this.#fields.values()].filter((f) => f.modelName === modelName);
  }

  selectionOf(
    modelName: string,
    fieldName: string,
  ): readonly SelectionOption[] {
    const field = this.get(modelName, fieldName);
    if (!field) {
      throw new FieldMetadataError(
        "FIELD_NOT_FOUND",
        `Field ${modelName}.${fieldName} not defined`,
      );
    }
    if (!field.selection) {
      throw new FieldMetadataError(
        "NOT_SELECTION_FIELD",
        `Field ${modelName}.${fieldName} is not a selection field`,
      );
    }
    return field.selection;
  }
}

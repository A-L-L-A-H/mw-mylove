export interface FieldDef {
  readonly name: string;
  readonly type: string;
  readonly required?: boolean;
  readonly selection?: readonly string[];
  readonly relation?: string;
}

export interface ModelDef {
  readonly name: string;
  readonly ownerAddon: string;
  readonly fields: ReadonlyMap<string, FieldDef>;
}

export class ModelRegistryError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = "ModelRegistryError";
    this.code = code;
  }
}

export class ModelRegistry {
  readonly #models = new Map<
    string,
    { name: string; ownerAddon: string; fields: Map<string, FieldDef> }
  >();

  registerModel(name: string, ownerAddon: string): void {
    if (this.#models.has(name)) {
      throw new ModelRegistryError(
        "MODEL_EXISTS",
        `Model ${name} already registered`,
      );
    }
    this.#models.set(name, { name, ownerAddon, fields: new Map() });
  }

  addField(modelName: string, field: FieldDef): void {
    const model = this.#models.get(modelName);
    if (!model) {
      throw new ModelRegistryError(
        "MODEL_NOT_FOUND",
        `Model ${modelName} not registered`,
      );
    }
    model.fields.set(field.name, field);
  }

  getModel(name: string): ModelDef | undefined {
    const model = this.#models.get(name);
    if (!model) return undefined;
    return {
      name: model.name,
      ownerAddon: model.ownerAddon,
      fields: model.fields,
    };
  }

  reflectFields(modelName: string): FieldDef[] {
    const model = this.#models.get(modelName);
    if (!model) {
      throw new ModelRegistryError(
        "MODEL_NOT_FOUND",
        `Model ${modelName} not registered`,
      );
    }
    return [...model.fields.values()];
  }

  listModels(): string[] {
    return [...this.#models.keys()];
  }

  ownerOf(modelName: string): string | undefined {
    return this.#models.get(modelName)?.ownerAddon;
  }
}

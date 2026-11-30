export class ExternalIdError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = "ExternalIdError";
    this.code = code;
  }
}

export interface ExternalId {
  readonly module: string;
  readonly name: string;
  readonly model: string;
  readonly resId: number;
}

export class ExternalIdRegistry {
  readonly #ids = new Map<string, ExternalId>();

  static #key(module: string, name: string): string {
    return `${module}.${name}`;
  }

  register(externalId: ExternalId): void {
    const key = ExternalIdRegistry.#key(externalId.module, externalId.name);
    if (this.#ids.has(key)) {
      throw new ExternalIdError(
        "DUPLICATE_EXTERNAL_ID",
        `External id ${key} already registered`,
      );
    }
    this.#ids.set(key, externalId);
  }

  resolve(module: string, name: string): ExternalId | undefined {
    return this.#ids.get(ExternalIdRegistry.#key(module, name));
  }

  resIdOf(module: string, name: string): number {
    const record = this.resolve(module, name);
    if (!record) {
      throw new ExternalIdError(
        "EXTERNAL_ID_NOT_FOUND",
        `External id ${module}.${name} not found`,
      );
    }
    return record.resId;
  }

  listForModel(model: string): ExternalId[] {
    return [...this.#ids.values()].filter((r) => r.model === model);
  }

  listForModule(module: string): ExternalId[] {
    return [...this.#ids.values()].filter((r) => r.module === module);
  }

  listAll(): ExternalId[] {
    return [...this.#ids.values()];
  }
}

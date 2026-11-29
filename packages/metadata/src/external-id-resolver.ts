import type { ExternalIdRegistry } from "./ir-model-data.ts";

export class ResolverError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = "ResolverError";
    this.code = code;
  }
}

export interface ResolvedRecord {
  readonly module: string;
  readonly name: string;
  readonly model: string;
  readonly resId: number;
}

export class ExternalIdResolver {
  readonly #registry: ExternalIdRegistry;
  readonly #aliases = new Map<string, string>();

  constructor(registry: ExternalIdRegistry) {
    this.#registry = registry;
  }

  static #key(module: string, name: string): string {
    return `${module}.${name}`;
  }

  publish(module: string, name: string, model: string, resId: number): void {
    this.#registry.register({ module, name, model, resId });
  }

  addAlias(
    module: string,
    aliasName: string,
    targetModule: string,
    targetName: string,
  ): void {
    const aliasKey = ExternalIdResolver.#key(module, aliasName);
    const targetKey = ExternalIdResolver.#key(targetModule, targetName);

    if (!this.#registry.resolve(targetModule, targetName)) {
      throw new ResolverError(
        "ALIAS_TARGET_NOT_FOUND",
        `Alias target ${targetKey} not published`,
      );
    }

    this.#aliases.set(aliasKey, targetKey);
  }

  resolve(module: string, name: string): ResolvedRecord {
    const direct = this.#registry.resolve(module, name);
    if (direct) {
      return {
        module: direct.module,
        name: direct.name,
        model: direct.model,
        resId: direct.resId,
      };
    }

    const aliasKey = ExternalIdResolver.#key(module, name);
    const targetKey = this.#aliases.get(aliasKey);
    if (targetKey) {
      const dotIndex = targetKey.indexOf(".");
      const target = this.#registry.resolve(
        targetKey.slice(0, dotIndex),
        targetKey.slice(dotIndex + 1),
      );
      if (target) {
        return {
          module: target.module,
          name: target.name,
          model: target.model,
          resId: target.resId,
        };
      }
    }

    throw new ResolverError(
      "RESOLVE_NOT_FOUND",
      `External id ${module}.${name} not resolvable`,
    );
  }

  rename(module: string, oldName: string, newName: string): void {
    const record = this.#registry.resolve(module, oldName);
    if (!record) {
      throw new ResolverError(
        "RENAME_SOURCE_NOT_FOUND",
        `External id ${module}.${oldName} not published`,
      );
    }

    this.#registry.register({
      module,
      name: newName,
      model: record.model,
      resId: record.resId,
    });
    this.#aliases.set(
      ExternalIdResolver.#key(module, oldName),
      ExternalIdResolver.#key(module, newName),
    );
  }
}

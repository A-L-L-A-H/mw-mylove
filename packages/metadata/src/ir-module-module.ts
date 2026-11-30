export type ModuleState =
  "uninstalled" | "installable" | "installed" | "unavailable";

export interface ModuleRow {
  readonly name: string;
  readonly state: ModuleState;
  readonly version: string;
  readonly checksum?: string;
  readonly dependencies: readonly string[];
  readonly excludes: readonly string[];
}

export class ModuleCatalogError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = "ModuleCatalogError";
    this.code = code;
  }
}

export class ModuleCatalog {
  readonly #modules = new Map<string, ModuleRow>();

  register(row: ModuleRow): void {
    if (this.#modules.has(row.name)) {
      throw new ModuleCatalogError(
        "MODULE_EXISTS",
        `Module ${row.name} already registered`,
      );
    }
    this.#modules.set(row.name, row);
  }

  get(name: string): ModuleRow | undefined {
    return this.#modules.get(name);
  }

  require(name: string): ModuleRow {
    const row = this.#modules.get(name);
    if (!row) {
      throw new ModuleCatalogError(
        "MODULE_NOT_FOUND",
        `Module ${name} not registered`,
      );
    }
    return row;
  }

  setState(name: string, state: ModuleState): void {
    const row = this.require(name);
    this.#modules.set(name, { ...row, state });
  }

  canInstall(name: string): boolean {
    const row = this.require(name);
    if (row.state === "unavailable") return false;
    for (const dep of row.dependencies) {
      const depRow = this.get(dep);
      if (!depRow) return false;
      if (depRow.state === "unavailable") return false;
    }
    for (const excluded of row.excludes) {
      const excludedRow = this.get(excluded);
      if (excludedRow && excludedRow.state === "installed") return false;
    }
    return true;
  }

  assertInstallable(name: string): void {
    if (!this.canInstall(name)) {
      const row = this.require(name);
      const depStates = row.dependencies
        .map((dep) => `${dep}=${this.get(dep)?.state ?? "missing"}`)
        .join(", ");
      throw new ModuleCatalogError(
        "INSTALL_BLOCKED",
        `Module ${name} (state=${row.state}) cannot install; deps: ${depStates}`,
      );
    }
  }

  listAll(): ModuleRow[] {
    return [...this.#modules.values()];
  }

  listInstalled(): ModuleRow[] {
    return this.listAll().filter((row) => row.state === "installed");
  }
}

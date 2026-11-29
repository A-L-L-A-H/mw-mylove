export type ViewType = "form" | "tree" | "kanban" | "search";

export interface ViewRow {
  readonly name: string;
  readonly type: ViewType;
  readonly model: string;
  readonly arch: string;
  readonly priority: number;
  readonly ownerAddon: string;
  readonly inheritId?: string;
}

export class ViewRegistryError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = "ViewRegistryError";
    this.code = code;
  }
}

export class ViewRegistry {
  readonly #views = new Map<string, ViewRow>();

  register(row: ViewRow): void {
    if (this.#views.has(row.name)) {
      throw new ViewRegistryError(
        "VIEW_EXISTS",
        `View ${row.name} already registered`,
      );
    }
    if (row.inheritId !== undefined && !this.#views.has(row.inheritId)) {
      throw new ViewRegistryError(
        "PARENT_VIEW_NOT_FOUND",
        `View ${row.name} inherits unknown view ${row.inheritId}`,
      );
    }
    this.#views.set(row.name, row);
  }

  get(name: string): ViewRow | undefined {
    return this.#views.get(name);
  }

  require(name: string): ViewRow {
    const view = this.#views.get(name);
    if (!view) {
      throw new ViewRegistryError(
        "VIEW_NOT_FOUND",
        `View ${name} not registered`,
      );
    }
    return view;
  }

  extensionsOf(parentName: string): ViewRow[] {
    this.require(parentName);
    return [...this.#views.values()]
      .filter((v) => v.inheritId === parentName)
      .sort((a, b) => a.priority - b.priority);
  }

  bestFor(model: string, type: ViewType): ViewRow | undefined {
    return [...this.#views.values()]
      .filter((v) => v.model === model && v.type === type)
      .sort((a, b) => a.priority - b.priority)[0];
  }

  listForModel(model: string): ViewRow[] {
    return [...this.#views.values()].filter((v) => v.model === model);
  }

  chainOf(name: string): ViewRow[] {
    const view = this.require(name);
    if (view.inheritId === undefined) return [view];
    return [...this.chainOf(view.inheritId), view];
  }
}

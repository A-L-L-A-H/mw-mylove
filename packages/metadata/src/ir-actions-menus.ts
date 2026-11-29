export interface ActionRow {
  readonly name: string;
  readonly bindingModel: string;
  readonly viewMode: readonly string[];
}

export interface MenuRow {
  readonly name: string;
  readonly action?: string;
  readonly parentId?: string;
}

export class ActionsMenusError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = "ActionsMenusError";
    this.code = code;
  }
}

export class ActionsMenusRegistry {
  readonly #actions = new Map<string, ActionRow>();
  readonly #menus = new Map<string, MenuRow>();

  registerAction(row: ActionRow): void {
    if (this.#actions.has(row.name)) {
      throw new ActionsMenusError(
        "ACTION_EXISTS",
        `Action ${row.name} already registered`,
      );
    }
    if (row.viewMode.length === 0) {
      throw new ActionsMenusError(
        "VIEW_MODE_EMPTY",
        `Action ${row.name} requires at least one view mode`,
      );
    }
    this.#actions.set(row.name, row);
  }

  registerMenu(row: MenuRow): void {
    if (this.#menus.has(row.name)) {
      throw new ActionsMenusError(
        "MENU_EXISTS",
        `Menu ${row.name} already registered`,
      );
    }
    if (row.action !== undefined && !this.#actions.has(row.action)) {
      throw new ActionsMenusError(
        "ACTION_NOT_FOUND",
        `Menu ${row.name} references unknown action ${row.action}`,
      );
    }
    if (row.parentId !== undefined && !this.#menus.has(row.parentId)) {
      throw new ActionsMenusError(
        "PARENT_MENU_NOT_FOUND",
        `Menu ${row.name} references unknown parent menu ${row.parentId}`,
      );
    }
    this.#menus.set(row.name, row);
  }

  getAction(name: string): ActionRow | undefined {
    return this.#actions.get(name);
  }

  requireAction(name: string): ActionRow {
    const action = this.#actions.get(name);
    if (!action) {
      throw new ActionsMenusError(
        "ACTION_NOT_FOUND",
        `Action ${name} not registered`,
      );
    }
    return action;
  }

  requireMenu(name: string): MenuRow {
    const menu = this.#menus.get(name);
    if (!menu) {
      throw new ActionsMenusError(
        "MENU_NOT_FOUND",
        `Menu ${name} not registered`,
      );
    }
    return menu;
  }

  actionsForModel(model: string): ActionRow[] {
    return [...this.#actions.values()].filter((a) => a.bindingModel === model);
  }

  childMenusOf(parentName: string): MenuRow[] {
    this.requireMenu(parentName);
    return [...this.#menus.values()].filter((m) => m.parentId === parentName);
  }

  menuPathOf(name: string): MenuRow[] {
    const menu = this.requireMenu(name);
    if (menu.parentId === undefined) return [menu];
    return [...this.menuPathOf(menu.parentId), menu];
  }
}

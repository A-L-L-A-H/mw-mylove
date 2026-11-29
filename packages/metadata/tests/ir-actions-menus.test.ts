import { describe, expect, test } from "bun:test";
import {
  ActionsMenusRegistry,
  ActionsMenusError,
  type ActionRow,
} from "../src/ir-actions-menus.ts";

const action = (
  overrides: Partial<ActionRow> & { name: string },
): ActionRow => ({
  bindingModel: "res.partner",
  viewMode: ["tree", "form"],
  ...overrides,
});

describe("ir-actions-menus (W066)", () => {
  test("action row stores binding model and view mode", () => {
    const registry = new ActionsMenusRegistry();
    registry.registerAction(
      action({
        name: "partner_action",
        bindingModel: "res.partner",
        viewMode: ["kanban"],
      }),
    );

    const row = registry.requireAction("partner_action");
    expect(row.bindingModel).toBe("res.partner");
    expect(row.viewMode).toEqual(["kanban"]);
  });

  test("menu row references action", () => {
    const registry = new ActionsMenusRegistry();
    registry.registerAction(action({ name: "act" }));
    registry.registerMenu({ name: "partners", action: "act" });

    const menu = registry.requireMenu("partners");
    expect(menu.action).toBe("act");
  });

  test("menu referencing unknown action rejected", () => {
    const registry = new ActionsMenusRegistry();
    expect(() => registry.registerMenu({ name: "m", action: "ghost" })).toThrow(
      "ACTION_NOT_FOUND",
    );
  });

  test("menu with unknown parent rejected", () => {
    const registry = new ActionsMenusRegistry();
    expect(() =>
      registry.registerMenu({ name: "m", parentId: "ghost" }),
    ).toThrow("PARENT_MENU_NOT_FOUND");
  });

  test("duplicate action rejected", () => {
    const registry = new ActionsMenusRegistry();
    registry.registerAction(action({ name: "a" }));
    expect(() => registry.registerAction(action({ name: "a" }))).toThrow(
      "ACTION_EXISTS",
    );
  });

  test("duplicate menu rejected", () => {
    const registry = new ActionsMenusRegistry();
    registry.registerMenu({ name: "m" });
    expect(() => registry.registerMenu({ name: "m" })).toThrow("MENU_EXISTS");
  });

  test("action without view modes rejected", () => {
    const registry = new ActionsMenusRegistry();
    expect(() =>
      registry.registerAction(action({ name: "a", viewMode: [] })),
    ).toThrow("VIEW_MODE_EMPTY");
  });

  test("actionsForModel filters by binding model", () => {
    const registry = new ActionsMenusRegistry();
    registry.registerAction(action({ name: "a1", bindingModel: "m1" }));
    registry.registerAction(action({ name: "a2", bindingModel: "m2" }));
    expect(registry.actionsForModel("m1").map((a) => a.name)).toEqual(["a1"]);
  });

  test("childMenusOf lists children", () => {
    const registry = new ActionsMenusRegistry();
    registry.registerMenu({ name: "root" });
    registry.registerMenu({ name: "child", parentId: "root" });
    expect(registry.childMenusOf("root").map((m) => m.name)).toEqual(["child"]);
  });

  test("menuPathOf walks to root", () => {
    const registry = new ActionsMenusRegistry();
    registry.registerMenu({ name: "root" });
    registry.registerMenu({ name: "mid", parentId: "root" });
    registry.registerMenu({ name: "leaf", parentId: "mid" });

    expect(registry.menuPathOf("leaf").map((m) => m.name)).toEqual([
      "root",
      "mid",
      "leaf",
    ]);
  });

  test("requireMenu unknown menu throws", () => {
    const registry = new ActionsMenusRegistry();
    expect(() => registry.requireMenu("ghost")).toThrow("MENU_NOT_FOUND");
  });

  test("errors are ActionsMenusError instances", () => {
    const registry = new ActionsMenusRegistry();
    try {
      registry.requireAction("ghost");
    } catch (error) {
      expect(error).toBeInstanceOf(ActionsMenusError);
    }
  });
});

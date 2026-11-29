import { describe, expect, test } from "bun:test";
import {
  ViewRegistry,
  ViewRegistryError,
  type ViewRow,
} from "../src/ir-ui-view.ts";

const view = (overrides: Partial<ViewRow> & { name: string }): ViewRow => ({
  type: "form",
  model: "res.partner",
  arch: "<form/>",
  priority: 16,
  ownerAddon: "base",
  ...overrides,
});

describe("ir-ui-view (W065)", () => {
  test("view row stores arch, priority, owner addon", () => {
    const registry = new ViewRegistry();
    registry.register(
      view({
        name: "partner_form",
        arch: "<form><field name='name'/></form>",
        priority: 10,
        ownerAddon: "crm",
      }),
    );

    const row = registry.require("partner_form");
    expect(row.arch).toBe("<form><field name='name'/></form>");
    expect(row.priority).toBe(10);
    expect(row.ownerAddon).toBe("crm");
  });

  test("extension view references parent view", () => {
    const registry = new ViewRegistry();
    registry.register(view({ name: "partner_form_base" }));
    registry.register(
      view({ name: "partner_form_ext", inheritId: "partner_form_base" }),
    );

    const ext = registry.require("partner_form_ext");
    expect(ext.inheritId).toBe("partner_form_base");
    expect(
      registry.extensionsOf("partner_form_base").map((v) => v.name),
    ).toEqual(["partner_form_ext"]);
  });

  test("extension with unknown parent rejected", () => {
    const registry = new ViewRegistry();
    expect(() =>
      registry.register(view({ name: "orphan", inheritId: "ghost" })),
    ).toThrow("PARENT_VIEW_NOT_FOUND");
  });

  test("duplicate view rejected", () => {
    const registry = new ViewRegistry();
    registry.register(view({ name: "v" }));
    expect(() => registry.register(view({ name: "v" }))).toThrow("VIEW_EXISTS");
  });

  test("extensions sorted by priority", () => {
    const registry = new ViewRegistry();
    registry.register(view({ name: "root" }));
    registry.register(view({ name: "low", inheritId: "root", priority: 5 }));
    registry.register(view({ name: "high", inheritId: "root", priority: 20 }));
    registry.register(view({ name: "mid", inheritId: "root", priority: 10 }));

    expect(registry.extensionsOf("root").map((v) => v.name)).toEqual([
      "low",
      "mid",
      "high",
    ]);
  });

  test("bestFor returns lowest priority matching view", () => {
    const registry = new ViewRegistry();
    registry.register(view({ name: "tree_a", type: "tree", priority: 16 }));
    registry.register(view({ name: "tree_b", type: "tree", priority: 1 }));
    expect(registry.bestFor("res.partner", "tree")!.name).toBe("tree_b");
  });

  test("chainOf walks inheritance to root", () => {
    const registry = new ViewRegistry();
    registry.register(view({ name: "root" }));
    registry.register(view({ name: "mid", inheritId: "root" }));
    registry.register(view({ name: "leaf", inheritId: "mid" }));

    expect(registry.chainOf("leaf").map((v) => v.name)).toEqual([
      "root",
      "mid",
      "leaf",
    ]);
  });

  test("require unknown view throws", () => {
    const registry = new ViewRegistry();
    expect(() => registry.require("ghost")).toThrow("VIEW_NOT_FOUND");
  });

  test("listForModel filters by model", () => {
    const registry = new ViewRegistry();
    registry.register(view({ name: "a", model: "m1" }));
    registry.register(view({ name: "b", model: "m2" }));
    expect(registry.listForModel("m1").map((v) => v.name)).toEqual(["a"]);
  });

  test("all errors are ViewRegistryError", () => {
    const registry = new ViewRegistry();
    registry.register(view({ name: "x" }));
    try {
      registry.register(view({ name: "x" }));
    } catch (error) {
      expect(error).toBeInstanceOf(ViewRegistryError);
    }
  });
});

import { describe, expect, test } from "bun:test";
import { ExternalIdRegistry, ExternalIdError } from "../src/ir-model-data.ts";

describe("ir-model-data (W057)", () => {
  test("external id maps module name to model res_id", () => {
    const registry = new ExternalIdRegistry();
    registry.register({
      module: "base",
      name: "partner_main",
      model: "res.partner",
      resId: 42,
    });

    const record = registry.resolve("base", "partner_main");
    expect(record).toBeDefined();
    expect(record!.model).toBe("res.partner");
    expect(record!.resId).toBe(42);
  });

  test("resIdOf returns mapped res_id", () => {
    const registry = new ExternalIdRegistry();
    registry.register({
      module: "sale",
      name: "seq_order",
      model: "ir.sequence",
      resId: 7,
    });
    expect(registry.resIdOf("sale", "seq_order")).toBe(7);
  });

  test("duplicate module name pair rejected", () => {
    const registry = new ExternalIdRegistry();
    registry.register({
      module: "base",
      name: "dup",
      model: "res.partner",
      resId: 1,
    });
    expect(() =>
      registry.register({
        module: "base",
        name: "dup",
        model: "res.partner",
        resId: 2,
      }),
    ).toThrow(ExternalIdError);
    expect(() =>
      registry.register({
        module: "base",
        name: "dup",
        model: "res.partner",
        resId: 2,
      }),
    ).toThrow("DUPLICATE_EXTERNAL_ID");
  });

  test("same name different module allowed", () => {
    const registry = new ExternalIdRegistry();
    registry.register({
      module: "base",
      name: "main",
      model: "res.partner",
      resId: 1,
    });
    registry.register({
      module: "sale",
      name: "main",
      model: "res.partner",
      resId: 2,
    });

    expect(registry.resIdOf("base", "main")).toBe(1);
    expect(registry.resIdOf("sale", "main")).toBe(2);
  });

  test("resIdOf unknown id throws EXTERNAL_ID_NOT_FOUND", () => {
    const registry = new ExternalIdRegistry();
    expect(() => registry.resIdOf("base", "nope")).toThrow(
      "EXTERNAL_ID_NOT_FOUND",
    );
  });

  test("resolve returns undefined for unknown id", () => {
    const registry = new ExternalIdRegistry();
    expect(registry.resolve("base", "nope")).toBeUndefined();
  });

  test("listForModel filters by model", () => {
    const registry = new ExternalIdRegistry();
    registry.register({
      module: "base",
      name: "a",
      model: "res.partner",
      resId: 1,
    });
    registry.register({
      module: "base",
      name: "b",
      model: "res.country",
      resId: 2,
    });
    registry.register({
      module: "sale",
      name: "c",
      model: "res.partner",
      resId: 3,
    });

    const list = registry.listForModel("res.partner");
    expect(list).toHaveLength(2);
    expect(list.map((r) => r.name)).toEqual(["a", "c"]);
  });

  test("listForModule filters by module", () => {
    const registry = new ExternalIdRegistry();
    registry.register({
      module: "base",
      name: "a",
      model: "res.partner",
      resId: 1,
    });
    registry.register({
      module: "sale",
      name: "b",
      model: "res.country",
      resId: 2,
    });

    const list = registry.listForModule("sale");
    expect(list).toHaveLength(1);
    expect(list[0].name).toBe("b");
  });

  test("listAll returns everything", () => {
    const registry = new ExternalIdRegistry();
    registry.register({ module: "base", name: "a", model: "m1", resId: 1 });
    registry.register({ module: "sale", name: "b", model: "m2", resId: 2 });
    expect(registry.listAll()).toHaveLength(2);
  });
});

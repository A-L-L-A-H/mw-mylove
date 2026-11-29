import { describe, expect, test } from "bun:test";
import { ModelRegistry, ModelRegistryError } from "../src/ir-model.ts";

describe("ir-model (W055)", () => {
  test("registers model with name and owner addon", () => {
    const registry = new ModelRegistry();
    registry.registerModel("res.partner", "base");

    const model = registry.getModel("res.partner");
    expect(model).toBeDefined();
    expect(model!.name).toBe("res.partner");
    expect(model!.ownerAddon).toBe("base");
  });

  test("owner addon recorded per model", () => {
    const registry = new ModelRegistry();
    registry.registerModel("sale.order", "sale");
    expect(registry.ownerOf("sale.order")).toBe("sale");
  });

  test("reflection returns registered fields", () => {
    const registry = new ModelRegistry();
    registry.registerModel("res.partner", "base");
    registry.addField("res.partner", {
      name: "name",
      type: "char",
      required: true,
    });
    registry.addField("res.partner", { name: "email", type: "char" });

    const fields = registry.reflectFields("res.partner");
    expect(fields).toHaveLength(2);
    expect(fields.map((f) => f.name)).toEqual(["name", "email"]);
    expect(fields[0].type).toBe("char");
    expect(fields[0].required).toBe(true);
  });

  test("reflection includes selection metadata", () => {
    const registry = new ModelRegistry();
    registry.registerModel("res.partner", "base");
    registry.addField("res.partner", {
      name: "state",
      type: "selection",
      selection: ["draft", "done"],
    });

    const fields = registry.reflectFields("res.partner");
    expect(fields[0].selection).toEqual(["draft", "done"]);
  });

  test("duplicate model registration throws", () => {
    const registry = new ModelRegistry();
    registry.registerModel("res.partner", "base");
    expect(() => registry.registerModel("res.partner", "other")).toThrow(
      ModelRegistryError,
    );
    expect(() => registry.registerModel("res.partner", "other")).toThrow(
      "MODEL_EXISTS",
    );
  });

  test("adding field to unknown model throws", () => {
    const registry = new ModelRegistry();
    expect(() =>
      registry.addField("nope", { name: "x", type: "char" }),
    ).toThrow("MODEL_NOT_FOUND");
  });

  test("reflecting unknown model throws", () => {
    const registry = new ModelRegistry();
    expect(() => registry.reflectFields("nope")).toThrow("MODEL_NOT_FOUND");
  });

  test("getModel returns undefined for unknown model", () => {
    const registry = new ModelRegistry();
    expect(registry.getModel("nope")).toBeUndefined();
  });

  test("listModels returns all registered models", () => {
    const registry = new ModelRegistry();
    registry.registerModel("a.model", "a");
    registry.registerModel("b.model", "b");
    expect(registry.listModels()).toEqual(["a.model", "b.model"]);
  });

  test("relation field metadata reflected", () => {
    const registry = new ModelRegistry();
    registry.registerModel("res.partner", "base");
    registry.registerModel("res.country", "base");
    registry.addField("res.partner", {
      name: "country_id",
      type: "many2one",
      relation: "res.country",
    });

    const fields = registry.reflectFields("res.partner");
    expect(fields[0].relation).toBe("res.country");
  });
});

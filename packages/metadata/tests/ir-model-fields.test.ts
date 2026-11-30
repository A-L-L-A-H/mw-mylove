import { describe, expect, test } from "bun:test";
import {
  FieldMetadataStore,
  FieldMetadataError,
} from "../src/ir-model-fields.ts";

describe("ir-model-fields (W056)", () => {
  test("field metadata stores type, label, help, required", () => {
    const store = new FieldMetadataStore();
    store.define({
      modelName: "res.partner",
      name: "name",
      type: "char",
      label: "Name",
      help: "Partner display name",
      required: true,
    });

    const field = store.get("res.partner", "name");
    expect(field).toBeDefined();
    expect(field!.type).toBe("char");
    expect(field!.label).toBe("Name");
    expect(field!.help).toBe("Partner display name");
    expect(field!.required).toBe(true);
  });

  test("selection metadata linked to field", () => {
    const store = new FieldMetadataStore();
    store.define({
      modelName: "res.partner",
      name: "state",
      type: "selection",
      label: "State",
      required: false,
      selection: [
        { value: "draft", label: "Draft" },
        { value: "done", label: "Done" },
      ],
    });

    const selection = store.selectionOf("res.partner", "state");
    expect(selection).toHaveLength(2);
    expect(selection[0]).toEqual({ value: "draft", label: "Draft" });
    expect(selection[1]).toEqual({ value: "done", label: "Done" });
  });

  test("selection field without selection metadata throws", () => {
    const store = new FieldMetadataStore();
    expect(() =>
      store.define({
        modelName: "res.partner",
        name: "state",
        type: "selection",
        label: "State",
        required: false,
      }),
    ).toThrow(FieldMetadataError);
    expect(() =>
      store.define({
        modelName: "res.partner",
        name: "state",
        type: "selection",
        label: "State",
        required: false,
      }),
    ).toThrow("SELECTION_REQUIRED");
  });

  test("duplicate field definition throws", () => {
    const store = new FieldMetadataStore();
    const def = {
      modelName: "res.partner",
      name: "name",
      type: "char",
      label: "Name",
      required: false,
    } as const;
    store.define(def);
    expect(() => store.define(def)).toThrow("FIELD_EXISTS");
  });

  test("get returns undefined for unknown field", () => {
    const store = new FieldMetadataStore();
    expect(store.get("res.partner", "nope")).toBeUndefined();
  });

  test("selectionOf unknown field throws FIELD_NOT_FOUND", () => {
    const store = new FieldMetadataStore();
    expect(() => store.selectionOf("res.partner", "nope")).toThrow(
      "FIELD_NOT_FOUND",
    );
  });

  test("selectionOf non-selection field throws NOT_SELECTION_FIELD", () => {
    const store = new FieldMetadataStore();
    store.define({
      modelName: "res.partner",
      name: "name",
      type: "char",
      label: "Name",
      required: false,
    });
    expect(() => store.selectionOf("res.partner", "name")).toThrow(
      "NOT_SELECTION_FIELD",
    );
  });

  test("listForModel returns only that model's fields", () => {
    const store = new FieldMetadataStore();
    store.define({
      modelName: "a.model",
      name: "x",
      type: "char",
      label: "X",
      required: false,
    });
    store.define({
      modelName: "b.model",
      name: "y",
      type: "char",
      label: "Y",
      required: false,
    });
    store.define({
      modelName: "a.model",
      name: "z",
      type: "char",
      label: "Z",
      required: false,
    });

    const fields = store.listForModel("a.model");
    expect(fields).toHaveLength(2);
    expect(fields.map((f) => f.name)).toEqual(["x", "z"]);
  });

  test("relation field metadata stored", () => {
    const store = new FieldMetadataStore();
    store.define({
      modelName: "res.partner",
      name: "country_id",
      type: "many2one",
      label: "Country",
      required: false,
      relation: "res.country",
    });

    const field = store.get("res.partner", "country_id");
    expect(field!.relation).toBe("res.country");
  });
});

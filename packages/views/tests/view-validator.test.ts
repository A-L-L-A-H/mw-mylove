import { describe, expect, test } from "bun:test";
import { parseViewDescriptor } from "../src/view-descriptor-parser.ts";
import {
  type ViewModelDefinition,
  type ViewModelRegistry,
  validateViewDescriptor,
} from "../src/view-validator.ts";

function createRegistry(
  models: readonly ViewModelDefinition[],
): ViewModelRegistry {
  const map = new Map<string, ViewModelDefinition>(
    models.map((model) => [model.name, model]),
  );
  return {
    getModel(name: string): ViewModelDefinition | undefined {
      return map.get(name);
    },
  };
}

describe("view descriptor validator (W098)", () => {
  const registry = createRegistry([
    {
      name: "academy.course",
      fields: {
        title: { type: "char", label: "Title" },
        state: { type: "selection", label: "State" },
      },
    },
  ]);

  test("referenced field validated against registry", () => {
    const descriptor = parseViewDescriptor([
      {
        tag: "form",
        attrs: { string: "course.form" },
        children: [
          {
            tag: "sheet",
            attrs: {},
            children: [
              {
                tag: "field",
                attrs: { name: "title", widget: "char" },
                children: [],
              },
              {
                tag: "field",
                attrs: { name: "state", widget: "statusbar" },
                children: [],
              },
            ],
          },
        ],
      },
    ]);

    const validated = validateViewDescriptor(descriptor, {
      modelName: "academy.course",
      registry,
    });

    expect(validated.modelName).toBe("academy.course");
    expect(validated.fields).toEqual([
      { name: "title", type: "char", widget: "char" },
      { name: "state", type: "selection", widget: "statusbar" },
    ]);
  });

  test("unregistered field fails validation", () => {
    const descriptor = parseViewDescriptor([
      {
        tag: "form",
        attrs: {},
        children: [
          {
            tag: "field",
            attrs: { name: "missing_field" },
            children: [],
          },
        ],
      },
    ]);

    expect(() =>
      validateViewDescriptor(descriptor, {
        modelName: "academy.course",
        registry,
      }),
    ).toThrow(/VIEW_FIELD_NOT_FOUND/);
  });

  test("invalid widget fails validation", () => {
    const descriptor = parseViewDescriptor([
      {
        tag: "form",
        attrs: {},
        children: [
          {
            tag: "field",
            attrs: { name: "title", widget: "non_existent_widget" },
            children: [],
          },
        ],
      },
    ]);

    expect(() =>
      validateViewDescriptor(descriptor, {
        modelName: "academy.course",
        registry,
      }),
    ).toThrow(/VIEW_WIDGET_INVALID/);
  });

  test("missing field name attribute fails validation", () => {
    const descriptor = parseViewDescriptor([
      {
        tag: "form",
        attrs: {},
        children: [
          {
            tag: "field",
            attrs: {},
            children: [],
          },
        ],
      },
    ]);

    expect(() =>
      validateViewDescriptor(descriptor, {
        modelName: "academy.course",
        registry,
      }),
    ).toThrow(/VIEW_VALIDATION_ERROR/);
  });

  test("unknown model fails validation", () => {
    const descriptor = parseViewDescriptor([
      {
        tag: "form",
        attrs: {},
        children: [],
      },
    ]);

    expect(() =>
      validateViewDescriptor(descriptor, {
        modelName: "unknown.model",
        registry,
      }),
    ).toThrow(/VIEW_MODEL_NOT_FOUND/);
  });
});

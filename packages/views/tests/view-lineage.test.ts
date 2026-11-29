import { describe, expect, test } from "bun:test";
import {
  createViewLineage,
  regenerateViewLineage,
  type ViewOverride,
} from "../src/view-lineage.ts";
import { parseViewDescriptor, type ViewDescriptor } from "../src/view-descriptor-parser.ts";
import type { ViewFieldDefinition, ViewModelDefinition } from "../src/view-validator.ts";

function model(fields: Record<string, ViewFieldDefinition>): ViewModelDefinition {
  return { name: "course", fields };
}

function simpleModel(): ViewModelDefinition {
  return model({
    title: { type: "char", label: "Title" },
    code: { type: "char" },
    notes: { type: "text" },
  });
}

function customFormDescriptor(): ViewDescriptor {
  return parseViewDescriptor([
    {
      tag: "form",
      attrs: { string: "course.form.custom" },
      children: [
        {
          tag: "field",
          attrs: { name: "title", widget: "char" },
          children: [],
        },
      ],
    },
  ]);
}

describe("view lineage (W102)", () => {
  test("W5.4 generated row stores generator_version and source_model_hash", () => {
    const rows = createViewLineage(simpleModel(), "1.0.0");
    const initialHash = rows[0]?.source_model_hash;

    expect(rows.map((lineageRow) => lineageRow.view_key)).toEqual([
      "course.form",
      "course.list",
      "course.search",
    ]);
    expect(rows.every((lineageRow) => lineageRow.generator_version === "1.0.0")).toBe(true);
    expect(rows.every((lineageRow) => lineageRow.source_model_hash === initialHash)).toBe(true);
    expect(initialHash).toMatch(/^[0-9a-f]{16}$/);
    expect(rows[0]?.generated_descriptor.root.tag).toBe("form");
    expect(rows[1]?.generated_descriptor.root.tag).toBe("list");
    expect(rows[2]?.generated_descriptor.root.attrs.class).toBe("search");
  });

  test("W5.4 source_model_hash changes with model definition", () => {
    const initialRows = createViewLineage(simpleModel(), "1.0.0");
    const changedModel = model({
      title: { type: "char", label: "Course title" },
      code: { type: "char" },
      notes: { type: "text" },
    });
    const changedRows = createViewLineage(changedModel, "1.0.0");

    expect(initialRows[0]?.source_model_hash).toBeDefined();
    expect(changedRows[0]?.source_model_hash).toBeDefined();
    expect(changedRows[0]?.source_model_hash).not.toBe(initialRows[0]?.source_model_hash);
  });

  test("W5.4 custom override is attached to the matching generated row", () => {
    const customDescriptor = customFormDescriptor();
    const overrides: ViewOverride[] = [
      { view_key: "course.form", descriptor: customDescriptor },
    ];

    const rows = createViewLineage(simpleModel(), "1.0.0", overrides);

    expect(rows[0]?.custom_descriptor).toBe(customDescriptor);
    expect(rows[1]?.custom_descriptor).toBeUndefined();
    expect(rows[2]?.custom_descriptor).toBeUndefined();
  });

  test("W5.4 custom override preserved on regenerate", () => {
    const customDescriptor = customFormDescriptor();
    const initialRows = createViewLineage(simpleModel(), "1.0.0", [
      { view_key: "course.form", descriptor: customDescriptor },
    ]);

    const regeneratedRows = regenerateViewLineage(initialRows, simpleModel(), "1.1.0");

    expect(regeneratedRows[0]?.custom_descriptor).toBe(customDescriptor);
    expect(regeneratedRows[0]?.generator_version).toBe("1.1.0");
    expect(regeneratedRows[0]?.source_model_hash).toBe(initialRows[0]?.source_model_hash);
    expect(regeneratedRows[0]?.generated_descriptor.root.tag).toBe("form");
  });
});

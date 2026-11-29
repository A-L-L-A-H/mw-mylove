import { describe, expect, test } from "bun:test";
import {
  buildModelFieldRegistry,
  getModelFields,
  hasModel,
  ModelFieldRegistryError,
} from "../src/model-field-registry.ts";
import { defineModel, fields } from "../../orm/src/model-dsl.ts";

describe("model-field-registry (W035)", () => {
  test("builder registers fields from descriptor", () => {
    const course = defineModel({
      name: "academy.course",
      description: "Academy Course",
      fields: {
        title: fields.char({ required: true }),
        seats: fields.integer({ default: 10 }),
        instructor_id: fields.many2one("res.partner", { onDelete: "restrict" }),
      },
    });

    const registry = buildModelFieldRegistry([course]);

    expect(hasModel(registry, "academy.course")).toBe(true);
    const fieldNames = getModelFields(registry, "academy.course");
    expect(fieldNames).toBeDefined();
    expect(fieldNames?.has("title")).toBe(true);
    expect(fieldNames?.has("seats")).toBe(true);
    expect(fieldNames?.has("instructor_id")).toBe(true);
    expect(fieldNames?.size).toBe(3);
  });

  test("duplicate model name fails build", () => {
    const course1 = defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    const course2 = defineModel({
      name: "academy.course",
      fields: { name: "Char" },
    });

    expect(() => buildModelFieldRegistry([course1, course2])).toThrow(
      ModelFieldRegistryError,
    );
    expect(() => buildModelFieldRegistry([course1, course2])).toThrow(
      /Duplicate model name/,
    );
  });

  test("getModelFields returns undefined for missing model", () => {
    const course = defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    const registry = buildModelFieldRegistry([course]);
    expect(getModelFields(registry, "nonexistent.model")).toBeUndefined();
    expect(hasModel(registry, "nonexistent.model")).toBe(false);
  });

  test("multiple models registered independently", () => {
    const course = defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    const session = defineModel({
      name: "academy.session",
      fields: { course_id: fields.many2one("academy.course") },
    });

    const registry = buildModelFieldRegistry([course, session]);
    expect(hasModel(registry, "academy.course")).toBe(true);
    expect(hasModel(registry, "academy.session")).toBe(true);
    expect(getModelFields(registry, "academy.course")?.size).toBe(1);
    expect(getModelFields(registry, "academy.session")?.size).toBe(1);
  });
});

import { describe, expect, test } from "bun:test";
import { buildModelFieldRegistry } from "../src/model-field-registry.ts";
import {
  createRegistryIndex,
  lookupModel,
  hasModelInIndex,
} from "../src/registry-index.ts";
import { defineModel, fields } from "../../orm/src/model-dsl.ts";

describe("registry-index (W036)", () => {
  test("index lookup by model name returns descriptor", () => {
    const course = defineModel({
      name: "academy.course",
      fields: { title: fields.char({ required: true }) },
    });

    const registry = buildModelFieldRegistry([course]);
    const index = createRegistryIndex(registry);

    const descriptor = lookupModel(index, "academy.course");
    expect(descriptor).toBeDefined();
    expect((descriptor as { name: string }).name).toBe("academy.course");
  });

  test("missing model returns undefined", () => {
    const course = defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    const registry = buildModelFieldRegistry([course]);
    const index = createRegistryIndex(registry);

    const descriptor = lookupModel(index, "nonexistent.model");
    expect(descriptor).toBeUndefined();
    expect(hasModelInIndex(index, "nonexistent.model")).toBe(false);
  });

  test("hasModelInIndex returns true for existing model", () => {
    const course = defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    const registry = buildModelFieldRegistry([course]);
    const index = createRegistryIndex(registry);

    expect(hasModelInIndex(index, "academy.course")).toBe(true);
  });

  test("multiple models indexed independently", () => {
    const course = defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    const session = defineModel({
      name: "academy.session",
      fields: { course_id: fields.many2one("academy.course") },
    });

    const registry = buildModelFieldRegistry([course, session]);
    const index = createRegistryIndex(registry);

    expect(lookupModel(index, "academy.course")).toBeDefined();
    expect(lookupModel(index, "academy.session")).toBeDefined();
    expect(hasModelInIndex(index, "academy.course")).toBe(true);
    expect(hasModelInIndex(index, "academy.session")).toBe(true);
  });
});

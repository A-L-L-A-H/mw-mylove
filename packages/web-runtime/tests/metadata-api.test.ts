import { describe, expect, test } from "bun:test";
import { AccessEvaluator } from "../../access/src/ir-access-evaluator.ts";
import { defineModel, fields } from "../../orm/src/model-dsl.ts";
import { buildModelFieldRegistry } from "../../registry/src/model-field-registry.ts";
import { getModelMetadata } from "../src/metadata-api.ts";

function buildContext() {
  const course = defineModel({
    name: "academy.course",
    description: "Academy Course",
    fields: {
      title: fields.char({ label: "Title" }),
      internal_note: fields.text({ label: "Internal Note" }),
    },
  });

  const registry = buildModelFieldRegistry([course]);
  const accessEvaluator = new AccessEvaluator();
  accessEvaluator.addGrant({
    model: "academy.course",
    group: "users",
    operations: ["r"],
  });

  const fieldPolicy = {
    canRead: (
      _modelName: string,
      fieldName: string,
      userGroups: readonly string[],
    ) => fieldName !== "internal_note" || userGroups.includes("auditor"),
  };

  return { registry, accessEvaluator, fieldPolicy };
}

describe("server metadata API (W095)", () => {
  test("returns model metadata fields allowed by user policy", () => {
    const context = buildContext();

    const metadata = getModelMetadata(
      context.registry,
      context.accessEvaluator,
      context.fieldPolicy,
      "academy.course",
      ["users", "auditor"],
    );

    expect(metadata.name).toBe("academy.course");
    expect(metadata.description).toBe("Academy Course");
    expect(Object.keys(metadata.fields)).toEqual(["title", "internal_note"]);
    expect(metadata.fields.title?.type).toBe("char");
    expect(metadata.fields.internal_note?.type).toBe("text");
  });

  test("omits restricted field from metadata response", () => {
    const context = buildContext();

    const metadata = getModelMetadata(
      context.registry,
      context.accessEvaluator,
      context.fieldPolicy,
      "academy.course",
      ["users"],
    );

    expect(Object.keys(metadata.fields)).toEqual(["title"]);
    expect(metadata.fields.internal_note).toBeUndefined();
  });

  test("denies metadata when model read is not granted", () => {
    const context = buildContext();

    expect(() =>
      getModelMetadata(
        context.registry,
        context.accessEvaluator,
        context.fieldPolicy,
        "academy.course",
        ["guests"],
      ),
    ).toThrow(/ACCESS_DENIED/);
  });

  test("rejects unknown model", () => {
    const context = buildContext();

    expect(() =>
      getModelMetadata(
        context.registry,
        context.accessEvaluator,
        context.fieldPolicy,
        "academy.missing",
        ["users"],
      ),
    ).toThrow(/Unknown model: academy\.missing/);
  });
});

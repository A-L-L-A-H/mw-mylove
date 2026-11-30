import { describe, expect, test } from "bun:test";
import { AccessEvaluator } from "../../access/src/ir-access-evaluator.ts";
import { defineModel, fields } from "../../orm/src/model-dsl.ts";
import { buildModelFieldRegistry } from "../../registry/src/model-field-registry.ts";
import { fieldsGet } from "../src/fields-get-api.ts";

function buildContext() {
  const course = defineModel({
    name: "academy.course",
    description: "Academy Course",
    fields: {
      title: fields.char({ label: "Title", help: "Course title" }),
      internal_note: fields.text({
        label: "Internal Note",
        help: "Internal notes for staff",
      }),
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

describe("fields get API (W096)", () => {
  test("returns type label help for accessible fields", () => {
    const context = buildContext();

    const result = fieldsGet(
      context.registry,
      context.accessEvaluator,
      context.fieldPolicy,
      "academy.course",
      ["users", "auditor"],
    );

    expect(result.model.name).toBe("academy.course");
    expect(result.fields.title.type).toBe("char");
    expect(result.fields.title.label).toBe("Title");
    expect(result.fields.title.help).toBe("Course title");
    expect(result.fields.internal_note.type).toBe("text");
    expect(result.fields.internal_note.label).toBe("Internal Note");
    expect(result.fields.internal_note.help).toBe("Internal notes for staff");
  });

  test("omits inaccessible fields from result", () => {
    const context = buildContext();

    const result = fieldsGet(
      context.registry,
      context.accessEvaluator,
      context.fieldPolicy,
      "academy.course",
      ["users"],
    );

    expect(Object.keys(result.fields)).toEqual(["title"]);
    expect(result.fields.internal_note).toBeUndefined();
  });

  test("denies fields_get when model read is not granted", () => {
    const context = buildContext();

    expect(() =>
      fieldsGet(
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
      fieldsGet(
        context.registry,
        context.accessEvaluator,
        context.fieldPolicy,
        "academy.missing",
        ["users"],
      ),
    ).toThrow(/Unknown model: academy\.missing/);
  });
});

import { describe, expect, test } from "bun:test";
import {
  ModelDslError,
  defineModel,
  field,
  fields,
  normalizeFieldShorthand,
} from "../src/model-dsl.ts";

describe("model-dsl (W031)", () => {
  test("accepts bare Char shorthand and normalizes it to a FieldDescriptor", () => {
    const model = defineModel({
      name: "academy.course",
      description: "Academy Course",
      fields: {
        title: "Char",
        seats: fields.Integer({ required: true, default: 10 }),
        instructor_id: fields.Many2one("res.partner", { onDelete: "restrict" }),
      },
    });

    expect(model.name).toBe("academy.course");
    expect(model.description).toBe("Academy Course");
    expect(model.fields.title).toEqual({ type: "Char", options: {} });
    expect(model.fields.seats).toEqual({
      type: "Integer",
      options: { required: true, default: 10 },
    });
    expect(model.fields.instructor_id).toEqual({
      type: "Many2one",
      options: { comodel: "res.partner", onDelete: "restrict" },
    });
  });

  test("rejects numeric model name", () => {
    expect(() =>
      defineModel({
        name: "123.course",
        fields: { title: "Char" },
      }),
    ).toThrow(ModelDslError);

    expect(() =>
      defineModel({
        name: "42",
        fields: { title: "Char" },
      }),
    ).toThrow(/INVALID_MODEL_NAME|Invalid model name/);
  });

  test("field helper and normalizeFieldShorthand produce immutable copies", () => {
    const descriptor = field("Monetary", { precision: 16, scale: 4 });
    expect(descriptor).toEqual({
      type: "Monetary",
      options: { precision: 16, scale: 4 },
    });
    expect(normalizeFieldShorthand("Char")).toEqual({ type: "Char", options: {} });
    expect(normalizeFieldShorthand(descriptor)).toEqual(descriptor);
  });

  test("fields builders cover all field types", () => {
    expect(fields.Char().type).toBe("Char");
    expect(fields.Text().type).toBe("Text");
    expect(fields.Integer().type).toBe("Integer");
    expect(fields.Float().type).toBe("Float");
    expect(fields.Boolean().type).toBe("Boolean");
    expect(fields.Date().type).toBe("Date");
    expect(fields.Datetime().type).toBe("Datetime");
    expect(fields.Monetary().type).toBe("Monetary");
    expect(fields.Selection().type).toBe("Selection");
    expect(fields.One2many("academy.session", "course_id").options.inverseName).toBe("course_id");
    expect(fields.Many2many("res.partner").options.comodel).toBe("res.partner");
    expect(fields.Binary().type).toBe("Binary");
    expect(fields.Html().type).toBe("Html");
    expect(fields.Json().type).toBe("Json");
  });
});

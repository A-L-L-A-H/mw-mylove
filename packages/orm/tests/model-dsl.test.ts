import { test, expect, describe } from "bun:test";
import {
  defineModel,
  normalizeFieldShorthand,
  fields,
  ModelDslError,
  type FieldType,
} from "../src/model-dsl";

describe("model-dsl", () => {
  describe("normalizeFieldShorthand", () => {
    test("accepts bare 'Char' shorthand and normalizes to lowercase type", () => {
      const result = normalizeFieldShorthand("Char");
      expect(result.type).toBe("char");
      expect(result.options).toEqual({});
    });

    test("accepts bare 'Text' shorthand", () => {
      const result = normalizeFieldShorthand("Text");
      expect(result.type).toBe("text");
    });

    test("accepts bare 'Integer' shorthand", () => {
      const result = normalizeFieldShorthand("Integer");
      expect(result.type).toBe("integer");
    });

    test("accepts bare 'Float' shorthand", () => {
      const result = normalizeFieldShorthand("Float");
      expect(result.type).toBe("float");
    });

    test("accepts bare 'Boolean' shorthand", () => {
      const result = normalizeFieldShorthand("Boolean");
      expect(result.type).toBe("boolean");
    });

    test("accepts bare 'Date' shorthand", () => {
      const result = normalizeFieldShorthand("Date");
      expect(result.type).toBe("date");
    });

    test("accepts bare 'Datetime' shorthand", () => {
      const result = normalizeFieldShorthand("Datetime");
      expect(result.type).toBe("datetime");
    });

    test("accepts bare 'Monetary' shorthand", () => {
      const result = normalizeFieldShorthand("Monetary");
      expect(result.type).toBe("monetary");
    });

    test("accepts bare 'Selection' shorthand", () => {
      const result = normalizeFieldShorthand("Selection");
      expect(result.type).toBe("selection");
    });

    test("accepts bare 'Many2one' shorthand", () => {
      const result = normalizeFieldShorthand("Many2one");
      expect(result.type).toBe("many2one");
    });

    test("accepts bare 'One2many' shorthand", () => {
      const result = normalizeFieldShorthand("One2many");
      expect(result.type).toBe("one2many");
    });

    test("accepts bare 'Many2many' shorthand", () => {
      const result = normalizeFieldShorthand("Many2many");
      expect(result.type).toBe("many2many");
    });

    test("accepts bare 'Binary' shorthand", () => {
      const result = normalizeFieldShorthand("Binary");
      expect(result.type).toBe("binary");
    });

    test("accepts bare 'Html' shorthand", () => {
      const result = normalizeFieldShorthand("Html");
      expect(result.type).toBe("html");
    });

    test("accepts bare 'Json' shorthand", () => {
      const result = normalizeFieldShorthand("Json");
      expect(result.type).toBe("json");
    });

    test("accepts FieldDescriptor object", () => {
      const descriptor = {
        type: "char" as FieldType,
        options: { required: true },
      };
      const result = normalizeFieldShorthand(descriptor);
      expect(result.type).toBe("char");
      expect(result.options.required).toBe(true);
    });

    test("throws on unknown field type string", () => {
      expect(() => normalizeFieldShorthand("InvalidType")).toThrow(
        ModelDslError,
      );
      try {
        normalizeFieldShorthand("InvalidType");
      } catch (error) {
        expect(error).toBeInstanceOf(ModelDslError);
        expect((error as ModelDslError).code).toBe("INVALID_FIELD_TYPE");
      }
    });
  });

  describe("defineModel", () => {
    test("accepts valid model name with bare Char shorthand", () => {
      const model = defineModel({
        name: "academy.course",
        fields: {
          name: "Char",
          description: "Text",
        },
      });

      expect(model.name).toBe("academy.course");
      expect(model.fields.name.type).toBe("char");
      expect(model.fields.description.type).toBe("text");
    });

    test("accepts valid model name with field builder functions", () => {
      const model = defineModel({
        name: "academy.course",
        fields: {
          name: fields.char({ required: true }),
          description: fields.text(),
          instructor_id: fields.many2one("res.partner"),
          session_ids: fields.one2many("academy.session", "course_id"),
        },
      });

      expect(model.name).toBe("academy.course");
      expect(model.fields.name.type).toBe("char");
      expect(model.fields.name.options.required).toBe(true);
      expect(model.fields.instructor_id.type).toBe("many2one");
      expect(model.fields.instructor_id.options.comodel).toBe("res.partner");
      expect(model.fields.session_ids.type).toBe("one2many");
      expect(model.fields.session_ids.options.inverseName).toBe("course_id");
    });

    test("rejects numeric model name starting with digit", () => {
      expect(() => defineModel({ name: "123model", fields: {} })).toThrow(
        ModelDslError,
      );
      try {
        defineModel({ name: "123model", fields: {} });
      } catch (error) {
        expect(error).toBeInstanceOf(ModelDslError);
        expect((error as ModelDslError).code).toBe("INVALID_MODEL_NAME");
        expect((error as ModelDslError).message).toContain(
          "lowercase dot-separated identifiers starting with a letter",
        );
      }
    });

    test("rejects model name with uppercase letters", () => {
      expect(() => defineModel({ name: "Academy.Course", fields: {} })).toThrow(
        ModelDslError,
      );
      try {
        defineModel({ name: "Academy.Course", fields: {} });
      } catch (error) {
        expect(error).toBeInstanceOf(ModelDslError);
        expect((error as ModelDslError).code).toBe("INVALID_MODEL_NAME");
      }
    });

    test("rejects model name with invalid characters", () => {
      expect(() => defineModel({ name: "academy-course", fields: {} })).toThrow(
        ModelDslError,
      );
      expect(() =>
        defineModel({ name: "academy_course", fields: {} }),
      ).not.toThrow();
    });

    test("rejects empty model name", () => {
      expect(() => defineModel({ name: "", fields: {} })).toThrow(
        ModelDslError,
      );
      try {
        defineModel({ name: "", fields: {} });
      } catch (error) {
        expect(error).toBeInstanceOf(ModelDslError);
        expect((error as ModelDslError).code).toBe("INVALID_MODEL_NAME");
      }
    });

    test("accepts valid model name with dots", () => {
      const model = defineModel({ name: "sale.order.line", fields: {} });
      expect(model.name).toBe("sale.order.line");
    });

    test("accepts valid model name with underscores", () => {
      const model = defineModel({ name: "res_partner_bank", fields: {} });
      expect(model.name).toBe("res_partner_bank");
    });

    test("sets description to name when not provided", () => {
      const model = defineModel({ name: "academy.course", fields: {} });
      expect(model.description).toBe("academy.course");
    });

    test("uses provided description", () => {
      const model = defineModel({
        name: "academy.course",
        description: "Course model",
        fields: {},
      });
      expect(model.description).toBe("Course model");
    });

    test("normalizes inherit string to array", () => {
      const model = defineModel({
        name: "academy.course",
        inherit: "mail.thread",
        fields: {},
      });
      expect(model.inherit).toEqual(["mail.thread"]);
    });

    test("accepts inherit array", () => {
      const model = defineModel({
        name: "academy.course",
        inherit: ["mail.thread", "mail.activity.mixin"],
        fields: {},
      });
      expect(model.inherit).toEqual(["mail.thread", "mail.activity.mixin"]);
    });

    test("defaults inherit to empty array", () => {
      const model = defineModel({ name: "academy.course", fields: {} });
      expect(model.inherit).toEqual([]);
    });

    test("includes table when provided", () => {
      const model = defineModel({
        name: "academy.course",
        table: "custom_table",
        fields: {},
      });
      expect(model.table).toBe("custom_table");
    });

    test("omits table when not provided", () => {
      const model = defineModel({ name: "academy.course", fields: {} });
      expect("table" in model).toBe(false);
    });

    test("includes constraints when provided", () => {
      const model = defineModel({
        name: "academy.course",
        fields: { name: "Char" },
        constraints: [
          {
            name: "unique_name",
            kind: "unique",
            fields: ["name"],
            message: "Name must be unique",
          },
        ],
      });
      expect(model.constraints).toHaveLength(1);
      expect(model.constraints[0].name).toBe("unique_name");
      expect(model.constraints[0].kind).toBe("unique");
    });

    test("defaults constraints to empty array", () => {
      const model = defineModel({ name: "academy.course", fields: {} });
      expect(model.constraints).toEqual([]);
    });

    test("normalizes all field shorthands in model", () => {
      const model = defineModel({
        name: "academy.course",
        fields: {
          name: "Char",
          description: "Text",
          count: "Integer",
          price: "Float",
          active: "Boolean",
          start_date: "Date",
          start_dt: "Datetime",
          amount: "Monetary",
          state: "Selection",
          partner_id: "Many2one",
          line_ids: "One2many",
          tag_ids: "Many2many",
          file: "Binary",
          html: "Html",
          data: "Json",
        },
      });

      const expectedTypes: Record<string, FieldType> = {
        name: "char",
        description: "text",
        count: "integer",
        price: "float",
        active: "boolean",
        start_date: "date",
        start_dt: "datetime",
        amount: "monetary",
        state: "selection",
        partner_id: "many2one",
        line_ids: "one2many",
        tag_ids: "many2many",
        file: "binary",
        html: "html",
        data: "json",
      };

      for (const [fieldName, expectedType] of Object.entries(expectedTypes)) {
        expect(model.fields[fieldName].type).toBe(expectedType);
      }
    });
  });

  describe("fields builders", () => {
    test("fields.char returns correct descriptor", () => {
      const result = fields.char({ required: true, maxLength: 100 });
      expect(result.type).toBe("char");
      expect(result.options.required).toBe(true);
      expect(result.options.maxLength).toBe(100);
    });

    test("fields.text returns correct descriptor", () => {
      const result = fields.text({ maxLength: 1000 });
      expect(result.type).toBe("text");
      expect(result.options.maxLength).toBe(1000);
    });

    test("fields.integer returns correct descriptor", () => {
      const result = fields.integer({ default: 0 });
      expect(result.type).toBe("integer");
      expect(result.options.default).toBe(0);
    });

    test("fields.many2one sets comodel", () => {
      const result = fields.many2one("res.partner", {
        required: true,
        onDelete: "cascade",
      });
      expect(result.type).toBe("many2one");
      expect(result.options.comodel).toBe("res.partner");
      expect(result.options.required).toBe(true);
      expect(result.options.onDelete).toBe("cascade");
    });

    test("fields.one2many sets comodel and inverseName", () => {
      const result = fields.one2many("sale.order.line", "order_id");
      expect(result.type).toBe("one2many");
      expect(result.options.comodel).toBe("sale.order.line");
      expect(result.options.inverseName).toBe("order_id");
    });

    test("fields.many2many sets comodel", () => {
      const result = fields.many2many("res.partner", {
        relationTable: "custom_rel",
      });
      expect(result.type).toBe("many2many");
      expect(result.options.comodel).toBe("res.partner");
      expect(result.options.relationTable).toBe("custom_rel");
    });

    test("fields.selection accepts selection options", () => {
      const result = fields.selection({
        selection: [
          ["draft", "Draft"],
          ["done", "Done"],
        ],
      });
      expect(result.type).toBe("selection");
      expect(result.options.selection).toEqual([
        ["draft", "Draft"],
        ["done", "Done"],
      ]);
    });
  });

  describe("ModelDslError", () => {
    test("has correct name and code", () => {
      const error = new ModelDslError("TEST_CODE", "Test message");
      expect(error.name).toBe("ModelDslError");
      expect(error.code).toBe("TEST_CODE");
      expect(error.message).toBe("Test message");
    });
  });
});

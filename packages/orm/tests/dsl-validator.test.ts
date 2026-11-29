import { describe, expect, test } from "bun:test";
import type { DslValidationError } from "../src/dsl-validator.ts";
import {
  isAcceptedReservedConvention,
  validateAndAcceptReserved,
  validateFieldDescriptor,
  validateModelDescriptor,
} from "../src/dsl-validator.ts";

describe("dsl-validator (W032)", () => {
  test("rejects reserved field id", () => {
    const errors = validateModelDescriptor({
      name: "test.model",
      fields: { id: "Integer" },
    });
    expect(
      errors.some(
        (e: DslValidationError) =>
          e.code === "RESERVED_FIELD_NAME" && e.fieldName === "id",
      ),
    ).toBe(true);
  });

  test("rejects other reserved field names: create_uid, create_date, write_uid, write_date, __last_update", () => {
    const reservedNames = [
      "create_uid",
      "create_date",
      "write_uid",
      "write_date",
      "__last_update",
    ];
    for (const name of reservedNames) {
      const errors = validateModelDescriptor({
        name: "test.model",
        fields: { [name]: "Integer" },
      });
      expect(
        errors.some(
          (e: DslValidationError) =>
            e.code === "RESERVED_FIELD_NAME" && e.fieldName === name,
        ),
        `should reject ${name}`,
      ).toBe(true);
    }
  });

  test("accepts active as reserved convention", () => {
    expect(isAcceptedReservedConvention("active")).toBe(true);
    expect(validateAndAcceptReserved("active")).toBe(true);
  });

  test("validateFieldDescriptor rejects reserved field name", () => {
    const errors = validateFieldDescriptor("id", {
      type: "Integer",
      options: {},
    });
    expect(
      errors.some((e: DslValidationError) => e.code === "RESERVED_FIELD_NAME"),
    ).toBe(true);
  });

  test("validateFieldDescriptor accepts non-reserved field name", () => {
    const errors = validateFieldDescriptor("custom_field", {
      type: "Integer",
      options: {},
    });
    expect(errors.length).toBe(0);
  });

  test("validateModelDescriptor returns INVALID_DESCRIPTOR for non-object input", () => {
    const errors = validateModelDescriptor(null);
    expect(
      errors.some((e: DslValidationError) => e.code === "INVALID_DESCRIPTOR"),
    ).toBe(true);
  });

  test("validateModelDescriptor accepts model with no reserved fields", () => {
    const errors = validateModelDescriptor({
      name: "test.model",
      fields: { name: "Char", value: "Integer" },
    });
    expect(errors.length).toBe(0);
  });
});

import { describe, expect, test } from "bun:test";
import { ApplicationError, ERROR_CODES } from "../src/error-taxonomy.ts";

describe("application error taxonomy", () => {
  test("defines the ACCESS_DENIED code", () => {
    expect(ERROR_CODES).toContain("ACCESS_DENIED");
    expect(new ApplicationError("ACCESS_DENIED", "Access denied").code).toBe(
      "ACCESS_DENIED",
    );
  });

  test("serializes public fields without leaking the stack", () => {
    const error = new ApplicationError("VALIDATION_ERROR", "Invalid value", {
      field: "name",
    });

    expect(error.serialize()).toEqual({
      code: "VALIDATION_ERROR",
      message: "Invalid value",
      details: { field: "name" },
    });
    expect(error.serialize()).not.toHaveProperty("stack");
    expect(JSON.stringify(error.serialize())).not.toContain(error.stack ?? "");
  });

  test("omits details when none were supplied", () => {
    expect(
      new ApplicationError("NOT_FOUND", "Record not found").serialize(),
    ).toEqual({
      code: "NOT_FOUND",
      message: "Record not found",
    });
  });
});

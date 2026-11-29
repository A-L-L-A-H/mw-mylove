import { describe, expect, test } from "bun:test";
import { CompatibilityValidator } from "../src/compatibility-validator.ts";

const makeValidator = () =>
  new CompatibilityValidator({ minVersion: "17.0.0", maxVersion: "17.9.9" });

describe("CompatibilityValidator", () => {
  test("accepts version inside core range", () => {
    const validator = makeValidator();
    const verdict = validator.validate("sale", "17.0.1.0.0");
    expect(verdict.compatible).toBe(true);
  });

  test("accepts exact bounds", () => {
    const validator = makeValidator();
    expect(validator.validate("a", "17.0.0").compatible).toBe(true);
    expect(validator.validate("b", "17.9.9").compatible).toBe(true);
  });

  test("blocks version below range", () => {
    const validator = makeValidator();
    const verdict = validator.validate("old_module", "16.0.4.0.0");
    expect(verdict.compatible).toBe(false);
    expect(verdict.reason).toContain("below core minimum");
  });

  test("blocks version above range", () => {
    const validator = makeValidator();
    const verdict = validator.validate("future_module", "18.0.0.0.0");
    expect(verdict.compatible).toBe(false);
    expect(verdict.reason).toContain("above core maximum");
  });

  test("rejects unparseable module version", () => {
    const validator = makeValidator();
    expect(() => validator.validate("x", "latest")).toThrow(
      "VERSION_UNPARSEABLE",
    );
  });

  test("rejects invalid range bounds", () => {
    expect(
      () =>
        new CompatibilityValidator({ minVersion: "17", maxVersion: "17.9.9" }),
    ).toThrow("RANGE_INVALID");
  });

  test("rejects inverted range", () => {
    expect(
      () =>
        new CompatibilityValidator({
          minVersion: "18.0.0",
          maxVersion: "17.0.0",
        }),
    ).toThrow("RANGE_INVERTED");
  });

  test("validateAll reports per-module verdicts", () => {
    const validator = makeValidator();
    const verdicts = validator.validateAll([
      { name: "good", version: "17.1.0" },
      { name: "bad", version: "18.1.0" },
    ]);
    expect(verdicts.map((v) => v.compatible)).toEqual([true, false]);
  });

  test("assertInstallable throws with blocked module names", () => {
    const validator = makeValidator();
    expect(() =>
      validator.assertInstallable([{ name: "bad", version: "19.0.0" }]),
    ).toThrow("INSTALL_BLOCKED");
    validator.assertInstallable([{ name: "good", version: "17.2.0" }]);
  });
});

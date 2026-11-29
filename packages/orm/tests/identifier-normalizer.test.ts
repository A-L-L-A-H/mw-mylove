import { describe, expect, test } from "bun:test";
import {
  IdentifierNormalizerError,
  MAX_IDENTIFIER_LENGTH,
  normalizeColumnName,
  normalizeIdentifier,
  normalizeModelName,
  normalizeTableName,
} from "../src/identifier-normalizer.ts";

describe("identifier-normalizer (W034)", () => {
  test("academy.course maps to academy_course", () => {
    expect(normalizeModelName("academy.course")).toBe("academy_course");
    expect(normalizeTableName("academy.course")).toBe("academy_course");
    expect(normalizeColumnName("academy.course")).toBe("academy_course");
  });

  test("overlong identifier fails with IDENTIFIER_TOO_LONG", () => {
    const longName = "a".repeat(MAX_IDENTIFIER_LENGTH + 1);
    let thrownError: IdentifierNormalizerError | null = null;
    try {
      normalizeIdentifier(longName);
    } catch (error) {
      thrownError = error as IdentifierNormalizerError;
    }
    expect(thrownError).toBeInstanceOf(IdentifierNormalizerError);
    expect(thrownError?.code).toBe("IDENTIFIER_TOO_LONG");
  });

  test("normalizeIdentifier handles various input formats", () => {
    expect(normalizeIdentifier("SimpleName")).toBe("simplename");
    expect(normalizeIdentifier("snake_case")).toBe("snake_case");
    expect(normalizeIdentifier("kebab-case")).toBe("kebabcase");
    expect(normalizeIdentifier("with.dots")).toBe("with_dots");
    expect(normalizeIdentifier("UPPERCASE")).toBe("uppercase");
    expect(normalizeIdentifier("MixedCase.Name")).toBe("mixedcase_name");
    expect(normalizeIdentifier("_leading_underscore")).toBe(
      "leading_underscore",
    );
    expect(normalizeIdentifier("trailing_underscore_")).toBe(
      "trailing_underscore",
    );
    expect(normalizeIdentifier("123numeric")).toBe("123numeric");
    expect(normalizeIdentifier("name-with-special!@#chars")).toBe(
      "namewithspecialchars",
    );
  });

  test("normalizeIdentifier at max length passes", () => {
    const maxLengthName = "a".repeat(MAX_IDENTIFIER_LENGTH);
    expect(normalizeIdentifier(maxLengthName)).toBe(maxLengthName);
  });

  test("all normalization functions behave identically", () => {
    const inputs = ["academy.course", "Res.Partner", "test_model.name"];
    for (const input of inputs) {
      expect(normalizeModelName(input)).toBe(normalizeTableName(input));
      expect(normalizeModelName(input)).toBe(normalizeColumnName(input));
    }
  });
});

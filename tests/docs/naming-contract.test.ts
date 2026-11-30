import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";

describe("naming contract", () => {
  const docPath = path.join(
    import.meta.dirname,
    "..",
    "..",
    "docs",
    "architecture",
    "naming-contract.md",
  );
  const content = readFileSync(docPath, "utf8");

  test("doc states dot notation and snake_case", () => {
    expect(content).toContain("dot notation");
    expect(content).toContain("snake_case");
  });
});

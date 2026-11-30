import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

describe("tenant mode contract", () => {
  test("declares database-per-tenant as the initial mode", () => {
    const contract = readFileSync(
      new URL("../../docs/architecture/tenancy-mode.md", import.meta.url),
      "utf8",
    );
    expect(contract).toContain("database-per-tenant");
  });
});

import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";

const docPath = path.join(
  import.meta.dir,
  "../../docs/architecture/package-boundaries.md",
);
const doc = readFileSync(docPath, "utf8");

describe("Package boundaries doc", () => {
  test("lists kernel to addon dependency direction", () => {
    expect(doc).toContain("kernel");
    expect(doc).toContain("addon");
  });

  test("asserts forbidden direction strings present", () => {
    expect(doc).toContain("addon -> kernel (forbidden)");
    expect(doc).toContain("app -> app (forbidden)");
  });

  test("declares package layers", () => {
    expect(doc).toContain("@mw/auth");
    expect(doc).toContain("@mw/ui");
    expect(doc).toContain("@mw/web");
  });
});

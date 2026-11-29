import { describe, expect, test } from "bun:test";
import { checkCompatibility, parseManifest } from "../src/manifest-parser.ts";

const BASE = { name: "sale", version: "17.0.1.0.0" };

describe("parseManifest", () => {
  test("validates required fields", () => {
    const manifest = parseManifest(
      JSON.stringify({ ...BASE, depends: ["base"] }),
      "/addons/sale",
    );
    expect(manifest.name).toBe("sale");
    expect(manifest.version).toBe("17.0.1.0.0");
    expect(manifest.depends).toEqual(["base"]);
    expect(manifest.externalDependencies).toEqual([]);
  });

  test("rejects invalid JSON", () => {
    expect(() => parseManifest("{oops", "/addons/sale")).toThrow(
      "MANIFEST_JSON_INVALID",
    );
  });

  test("rejects non-object manifest", () => {
    expect(() => parseManifest("[1]", "/addons/sale")).toThrow(
      "MANIFEST_OBJECT_INVALID",
    );
  });

  test("rejects unknown manifest field", () => {
    expect(() =>
      parseManifest(
        JSON.stringify({ ...BASE, exec_on_load: "evil()" }),
        "/addons/sale",
      ),
    ).toThrow("MANIFEST_FIELD_UNKNOWN");
  });

  test("rejects missing name", () => {
    expect(() =>
      parseManifest(JSON.stringify({ version: "17.0.0" }), "/addons/sale"),
    ).toThrow("MANIFEST_FIELD_REQUIRED");
  });

  test("rejects missing version", () => {
    expect(() =>
      parseManifest(JSON.stringify({ name: "sale" }), "/addons/sale"),
    ).toThrow("MANIFEST_FIELD_REQUIRED");
  });

  test("rejects non-semver version", () => {
    expect(() =>
      parseManifest(
        JSON.stringify({ name: "sale", version: "latest" }),
        "/addons/sale",
      ),
    ).toThrow("MANIFEST_VERSION_FORMAT");
  });

  test("rejects non-array depends", () => {
    expect(() =>
      parseManifest(
        JSON.stringify({ ...BASE, depends: "base" }),
        "/addons/sale",
      ),
    ).toThrow("MANIFEST_DEPENDS_INVALID");
  });

  test("rejects self dependency", () => {
    expect(() =>
      parseManifest(
        JSON.stringify({ ...BASE, depends: ["sale"] }),
        "/addons/sale",
      ),
    ).toThrow("MANIFEST_SELF_DEPENDENCY");
  });

  test("accepts external dependencies list", () => {
    const manifest = parseManifest(
      JSON.stringify({ ...BASE, externalDependencies: ["python-requests"] }),
      "/addons/sale",
    );
    expect(manifest.externalDependencies).toEqual(["python-requests"]);
  });
});

describe("checkCompatibility", () => {
  test("compatible when major matches", () => {
    expect(checkCompatibility({ version: "17.0.5.0.0" }, "17.0")).toEqual({
      compatible: true,
    });
  });

  test("incompatible on major mismatch", () => {
    const result = checkCompatibility({ version: "18.0.1.0.0" }, "17.0");
    expect(result.compatible).toBe(false);
    expect(result.reason).toContain("major mismatch");
  });
});

import { describe, expect, test } from "bun:test";
import { ADDON_MANIFEST_SCHEMA } from "../src/manifest-schema.ts";

describe("addon manifest schema", () => {
  test("lists all blueprint manifest fields", () => {
    expect(Object.keys(ADDON_MANIFEST_SCHEMA.properties)).toEqual([
      "name",
      "version",
      "depends",
      "application",
      "data",
      "license",
      "summary",
      "category",
      "author",
      "website",
      "installable",
      "auto_install",
      "excludes",
      "countries",
      "assets",
      "demo",
      "external_dependencies",
      "edition",
      "core_compatibility",
      "post_init_hook",
      "uninstall_policy",
    ]);
  });

  test("rejects unknown root fields", () => {
    expect(ADDON_MANIFEST_SCHEMA.additionalProperties).toBe(false);
  });
});

import { describe, expect, test } from "bun:test";
import { PackageScanner, readManifest } from "../src/package-discovery.ts";

const MANIFEST = JSON.stringify({
  name: "sale",
  version: "17.0.1.0.0",
  depends: ["base"],
});

describe("readManifest", () => {
  test("reads manifest without code execution", () => {
    const manifest = readManifest("/addons/sale/__manifest__.json", MANIFEST);
    expect(manifest.name).toBe("sale");
    expect(manifest.version).toBe("17.0.1.0.0");
    expect(manifest.depends).toEqual(["base"]);
  });

  test("defaults depends to empty array", () => {
    const manifest = readManifest(
      "/addons/base/__manifest__.json",
      JSON.stringify({ name: "base", version: "1.0.0" }),
    );
    expect(manifest.depends).toEqual([]);
  });

  test("rejects invalid JSON", () => {
    expect(() =>
      readManifest("/addons/x/__manifest__.json", "{not json"),
    ).toThrow("MANIFEST_PARSE_FAILED");
  });

  test("rejects non-object manifest", () => {
    expect(() => readManifest("/addons/x/__manifest__.json", "[1,2]")).toThrow(
      "MANIFEST_PARSE_FAILED",
    );
  });

  test("rejects missing name", () => {
    expect(() =>
      readManifest(
        "/addons/x/__manifest__.json",
        JSON.stringify({ version: "1.0.0" }),
      ),
    ).toThrow("MANIFEST_NAME_INVALID");
  });

  test("rejects missing version", () => {
    expect(() =>
      readManifest(
        "/addons/x/__manifest__.json",
        JSON.stringify({ name: "x" }),
      ),
    ).toThrow("MANIFEST_VERSION_INVALID");
  });

  test("rejects non-array depends", () => {
    expect(() =>
      readManifest(
        "/addons/x/__manifest__.json",
        JSON.stringify({ name: "x", version: "1", depends: "base" }),
      ),
    ).toThrow("MANIFEST_DEPENDS_INVALID");
  });
});

describe("PackageScanner", () => {
  test("reports trusted path list", () => {
    const scanner = new PackageScanner(["/addons"]);
    const trusted = scanner.trustedPaths([
      "/addons/sale",
      "/tmp/evil",
      "/addons/base",
    ]);
    expect(trusted).toEqual(["/addons/base", "/addons/sale"]);
  });

  test("rejects empty trusted roots", () => {
    expect(() => new PackageScanner([])).toThrow("TRUSTED_ROOTS_EMPTY");
  });

  test("rejects path traversal outside root", () => {
    const scanner = new PackageScanner(["/addons"]);
    expect(scanner.trustedPaths(["/addons/../evil"])).toEqual([]);
  });

  test("allows subdirectory inside root", () => {
    const scanner = new PackageScanner(["/addons"]);
    expect(scanner.trustedPaths(["/addons/deep/nested/module"])).toEqual([
      "/addons/deep/nested/module",
    ]);
  });

  test("discovers only trusted packages", () => {
    const scanner = new PackageScanner(["/addons"]);
    const found = scanner.discover([
      { path: "/addons/sale", manifestJson: MANIFEST },
      { path: "/tmp/evil", manifestJson: MANIFEST },
    ]);
    expect(found).toHaveLength(1);
    expect(found[0].manifest.name).toBe("sale");
  });

  test("skips trusted package with broken manifest", () => {
    const scanner = new PackageScanner(["/addons"]);
    expect(() =>
      scanner.discover([{ path: "/addons/broken", manifestJson: "nope" }]),
    ).toThrow("MANIFEST_PARSE_FAILED");
  });
});

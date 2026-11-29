import { describe, expect, test } from "bun:test";
import {
  DependencyMetadata,
  DependencyMetadataError,
} from "../src/dependency-metadata.ts";

describe("dependency-metadata (W060)", () => {
  test("dependency rows list hard dependencies", () => {
    const meta = new DependencyMetadata();
    meta.addDependency({ module: "sale", dependsOn: "base" });
    meta.addDependency({ module: "sale", dependsOn: "account" });

    expect(meta.hardDependenciesOf("sale")).toEqual(["base", "account"]);
  });

  test("exclusion rows list incompatible addons", () => {
    const meta = new DependencyMetadata();
    meta.addExclusion({ module: "l10n_id", incompatibleWith: "l10n_us" });

    expect(meta.exclusionsOf("l10n_id")).toEqual(["l10n_us"]);
  });

  test("isCompatible false for declared exclusion", () => {
    const meta = new DependencyMetadata();
    meta.addExclusion({ module: "a", incompatibleWith: "b" });
    expect(meta.isCompatible("a", "b")).toBe(false);
  });

  test("isCompatible true for unrelated modules", () => {
    const meta = new DependencyMetadata();
    expect(meta.isCompatible("a", "b")).toBe(true);
  });

  test("exclusion is symmetric in isCompatible", () => {
    const meta = new DependencyMetadata();
    meta.addExclusion({ module: "a", incompatibleWith: "b" });
    expect(meta.isCompatible("b", "a")).toBe(false);
  });

  test("self dependency rejected", () => {
    const meta = new DependencyMetadata();
    expect(() => meta.addDependency({ module: "a", dependsOn: "a" })).toThrow(
      "SELF_DEPENDENCY",
    );
  });

  test("self exclusion rejected", () => {
    const meta = new DependencyMetadata();
    expect(() =>
      meta.addExclusion({ module: "a", incompatibleWith: "a" }),
    ).toThrow("SELF_EXCLUSION");
  });

  test("duplicate dependency rejected", () => {
    const meta = new DependencyMetadata();
    meta.addDependency({ module: "a", dependsOn: "b" });
    expect(() => meta.addDependency({ module: "a", dependsOn: "b" })).toThrow(
      "DUPLICATE_DEPENDENCY",
    );
  });

  test("duplicate exclusion rejected", () => {
    const meta = new DependencyMetadata();
    meta.addExclusion({ module: "a", incompatibleWith: "b" });
    expect(() =>
      meta.addExclusion({ module: "a", incompatibleWith: "b" }),
    ).toThrow("DUPLICATE_EXCLUSION");
  });

  test("dependentsOf lists reverse dependencies", () => {
    const meta = new DependencyMetadata();
    meta.addDependency({ module: "sale", dependsOn: "base" });
    meta.addDependency({ module: "crm", dependsOn: "base" });
    expect(meta.dependentsOf("base")).toEqual(["sale", "crm"]);
  });

  test("hasCycle detects dependency cycle", () => {
    const meta = new DependencyMetadata();
    meta.addDependency({ module: "a", dependsOn: "b" });
    meta.addDependency({ module: "b", dependsOn: "a" });
    expect(meta.hasCycle()).toBe(true);
  });

  test("hasCycle false for acyclic graph", () => {
    const meta = new DependencyMetadata();
    meta.addDependency({ module: "sale", dependsOn: "base" });
    meta.addDependency({ module: "crm", dependsOn: "base" });
    expect(meta.hasCycle()).toBe(false);
  });

  test("all errors are DependencyMetadataError instances", () => {
    const meta = new DependencyMetadata();
    try {
      meta.addDependency({ module: "a", dependsOn: "a" });
    } catch (error) {
      expect(error).toBeInstanceOf(DependencyMetadataError);
    }
  });
});

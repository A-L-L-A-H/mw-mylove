import { describe, expect, test } from "bun:test";
import { DependencySolver } from "../src/dependency-solver.ts";

describe("DependencySolver", () => {
  test("returns transitive closure in dependency-first order", () => {
    const solver = new DependencySolver({
      sale: ["sale_management", "account"],
      sale_management: ["base"],
      account: ["base"],
      base: [],
    });
    expect(solver.resolveInstallOrder("sale")).toEqual([
      "base",
      "sale_management",
      "account",
      "sale",
    ]);
  });

  test("unknown module throws", () => {
    const solver = new DependencySolver({ base: [] });
    expect(() => solver.resolveInstallOrder("ghost")).toThrow("MODULE_UNKNOWN");
  });

  test("cycle report includes full path", () => {
    const solver = new DependencySolver({
      a: ["b"],
      b: ["c"],
      c: ["a"],
    });
    expect(solver.cyclePath("a")).toEqual(["a", "b", "c", "a"]);
  });

  test("cycle throws during resolve", () => {
    const solver = new DependencySolver({ a: ["b"], b: ["a"] });
    expect(() => solver.resolveInstallOrder("a")).toThrow("DEPENDENCY_CYCLE");
  });

  test("no cycle reports NO_CYCLE", () => {
    const solver = new DependencySolver({ a: [], b: ["a"] });
    expect(() => solver.cyclePath("a")).toThrow("NO_CYCLE");
  });

  test("missingDependencies reports undefined modules", () => {
    const solver = new DependencySolver({
      sale: ["account", "base"],
      account: ["ghost"],
      base: [],
    });
    expect(solver.missingDependencies("sale")).toEqual(["ghost"]);
  });

  test("diamond dependency deduplicates", () => {
    const solver = new DependencySolver({
      top: ["left", "right"],
      left: ["shared"],
      right: ["shared"],
      shared: [],
    });
    const order = solver.resolveInstallOrder("top");
    expect(order.indexOf("shared")).toBeLessThan(order.indexOf("left"));
    expect(order.indexOf("shared")).toBeLessThan(order.indexOf("right"));
    expect(order.filter((name) => name === "shared")).toHaveLength(1);
  });
});

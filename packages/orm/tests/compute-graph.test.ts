import { describe, expect, test } from "bun:test";
import {
  buildComputeGraph,
  evaluateComputeGraph,
  getComputeDependencies,
  getComputedFields,
  ComputeGraphError,
} from "../src/compute-graph.ts";

describe("compute-graph (W047)", () => {
  test("graph builds from depends paths", () => {
    const nodes = [
      {
        field: "total",
        depends: ["price", "qty"],
        compute: (v) => (v.price as number) * (v.qty as number),
      },
      { field: "price", depends: [], compute: () => 10 },
      { field: "qty", depends: [], compute: () => 5 },
    ];

    const graph = buildComputeGraph(nodes);

    expect(graph.order).toEqual(["price", "qty", "total"]);
    expect(graph.nodes.size).toBe(3);
  });

  test("graph handles multiple dependency levels", () => {
    const nodes = [
      { field: "c", depends: ["b"], compute: (v) => (v.b as number) + 1 },
      { field: "b", depends: ["a"], compute: (v) => (v.a as number) * 2 },
      { field: "a", depends: [], compute: () => 1 },
    ];

    const graph = buildComputeGraph(nodes);

    expect(graph.order).toEqual(["a", "b", "c"]);
  });

  test("graph handles independent branches", () => {
    const nodes = [
      { field: "x", depends: [], compute: () => 1 },
      { field: "y", depends: [], compute: () => 2 },
      {
        field: "z",
        depends: ["x", "y"],
        compute: (v) => (v.x as number) + (v.y as number),
      },
    ];

    const graph = buildComputeGraph(nodes);

    expect(graph.order).toContain("x");
    expect(graph.order).toContain("y");
    expect(graph.order.indexOf("x") < graph.order.indexOf("z")).toBe(true);
    expect(graph.order.indexOf("y") < graph.order.indexOf("z")).toBe(true);
  });

  test("cycle fails registry build", () => {
    const nodes = [
      { field: "a", depends: ["b"], compute: (v) => v.b },
      { field: "b", depends: ["a"], compute: (v) => v.a },
    ];

    expect(() => buildComputeGraph(nodes)).toThrow(ComputeGraphError);
    expect(() => buildComputeGraph(nodes)).toThrow("Cycle detected");
  });

  test("cycle with multiple nodes fails", () => {
    const nodes = [
      { field: "a", depends: ["b"], compute: (v) => v.b },
      { field: "b", depends: ["c"], compute: (v) => v.c },
      { field: "c", depends: ["a"], compute: (v) => v.a },
    ];

    expect(() => buildComputeGraph(nodes)).toThrow(ComputeGraphError);
    expect(() => buildComputeGraph(nodes)).toThrow("Cycle detected");
  });

  test("cycle error includes cycle path", () => {
    const nodes = [
      { field: "a", depends: ["b"], compute: (v) => v.b },
      { field: "b", depends: ["a"], compute: (v) => v.a },
    ];

    try {
      buildComputeGraph(nodes);
    } catch (error) {
      expect(error).toBeInstanceOf(ComputeGraphError);
      expect((error as ComputeGraphError).code).toBe("CYCLE_DETECTED");
      expect((error as ComputeGraphError).cycle).toContain("a");
      expect((error as ComputeGraphError).cycle).toContain("b");
    }
  });

  test("evaluateComputeGraph computes values in order", () => {
    const nodes = [
      {
        field: "total",
        depends: ["price", "qty"],
        compute: (v) => (v.price as number) * (v.qty as number),
      },
      { field: "price", depends: [], compute: () => 10 },
      { field: "qty", depends: [], compute: () => 5 },
    ];
    const graph = buildComputeGraph(nodes);

    const result = evaluateComputeGraph(graph, {});

    expect(result.price).toBe(10);
    expect(result.qty).toBe(5);
    expect(result.total).toBe(50);
  });

  test("evaluateComputeGraph uses initial values", () => {
    const nodes = [
      {
        field: "total",
        depends: ["price", "qty"],
        compute: (v) => (v.price as number) * (v.qty as number),
      },
      { field: "price", depends: [], compute: () => 10 },
      { field: "qty", depends: [], compute: () => 5 },
    ];
    const graph = buildComputeGraph(nodes);

    const result = evaluateComputeGraph(graph, { price: 20 });

    expect(result.price).toBe(20); // overridden
    expect(result.qty).toBe(5);
    expect(result.total).toBe(100);
  });

  test("getComputeDependencies returns direct dependencies", () => {
    const nodes = [
      { field: "c", depends: ["a", "b"], compute: () => 0 },
      { field: "a", depends: [], compute: () => 0 },
      { field: "b", depends: [], compute: () => 0 },
    ];
    const graph = buildComputeGraph(nodes);

    const deps = getComputeDependencies(graph, "c");

    expect(deps).toEqual(["a", "b"]);
  });

  test("getComputeDependencies returns empty for unknown field", () => {
    const nodes = [{ field: "a", depends: [], compute: () => 0 }];
    const graph = buildComputeGraph(nodes);

    const deps = getComputeDependencies(graph, "unknown");

    expect(deps).toEqual([]);
  });

  test("getComputedFields returns all fields", () => {
    const nodes = [
      { field: "a", depends: [], compute: () => 0 },
      { field: "b", depends: ["a"], compute: () => 0 },
      { field: "c", depends: ["a", "b"], compute: () => 0 },
    ];
    const graph = buildComputeGraph(nodes);

    const fields = getComputedFields(graph);

    expect(fields).toEqual(["a", "b", "c"]);
  });

  test("duplicate field throws", () => {
    const nodes = [
      { field: "a", depends: [], compute: () => 0 },
      { field: "a", depends: [], compute: () => 1 },
    ];

    expect(() => buildComputeGraph(nodes)).toThrow(ComputeGraphError);
    try {
      buildComputeGraph(nodes);
    } catch (error) {
      expect((error as ComputeGraphError).code).toBe("DUPLICATE_FIELD");
    }
  });

  test("missing dependency throws", () => {
    const nodes = [{ field: "a", depends: ["missing"], compute: () => 0 }];

    expect(() => buildComputeGraph(nodes)).toThrow(ComputeGraphError);
    try {
      buildComputeGraph(nodes);
    } catch (error) {
      expect((error as ComputeGraphError).code).toBe("MISSING_DEPENDENCY");
    }
  });
});

import { describe, expect, test } from "bun:test";
import {
  renderGraph,
  type GraphFieldDescriptor,
  type GraphGroupDescriptor,
  type GraphRegistry,
} from "../src/graph-renderer.ts";

const fieldDescriptors: readonly GraphFieldDescriptor[] = Object.freeze([
  { name: "category", label: "Category", type: "group", stored: true },
  { name: "amount", label: "Amount", type: "number" },
  { name: "computed", label: "Computed", type: "group", stored: false },
]);

const registry: GraphRegistry = Object.freeze({ fieldDescriptors });

const groups: readonly GraphGroupDescriptor[] = Object.freeze([
  { field: "category", aggregation: "count" },
  { field: "category", aggregation: "sum", targetField: "amount" },
  { field: "category", aggregation: "avg", targetField: "amount" },
]);

const rows: readonly Record<string, string | number | boolean | null | undefined>[] = Object.freeze([
  { category: "A", amount: 100, computed: "x" },
  { category: "A", amount: 200, computed: "y" },
  { category: "B", amount: 300, computed: "z" },
]);

describe("graph renderer (W108)", () => {
  test("W5.7 graph uses readGroup aggregation", () => {
    const rendered = renderGraph({ groups, registry, rows });

    expect(rendered.groups).toHaveLength(2);
    const groupA = rendered.groups.find((g) => g.value === "A");
    const groupB = rendered.groups.find((g) => g.value === "B");
    expect(groupA).toBeDefined();
    expect(groupB).toBeDefined();
    expect(groupA!.aggregations).toEqual([
      { aggregation: "count", target: "category", value: 2 },
      { aggregation: "sum", target: "amount", value: 300 },
      { aggregation: "avg", target: "amount", value: 150 },
    ]);
    expect(groupB!.aggregations[0].value).toBe(1);
    expect(rendered.server).toEqual({ applied: true });
  });

  test("W5.7 non stored computed group fails with typed error", () => {
    expect(() =>
      renderGraph({
        groups: [{ field: "computed", aggregation: "count" }],
        registry,
        rows,
      }),
    ).toThrow(/GRAPH_GROUP_FIELD_NOT_STORED/);
  });

  test("W5.7 unknown group field is rejected", () => {
    expect(() =>
      renderGraph({
        groups: [{ field: "missing", aggregation: "count" }],
        registry,
        rows,
      }),
    ).toThrow(/GRAPH_GROUP_FIELD_UNKNOWN/);
  });

  test("W5.7 unknown target field is rejected", () => {
    expect(() =>
      renderGraph({
        groups: [{ field: "category", aggregation: "sum", targetField: "missing" }],
        registry,
        rows,
      }),
    ).toThrow(/GRAPH_TARGET_FIELD_UNKNOWN/);
  });

  test("W5.7 invalid target field type is rejected", () => {
    expect(() =>
      renderGraph({
        groups: [{ field: "category", aggregation: "sum", targetField: "computed" }],
        registry,
        rows,
      }),
    ).toThrow(/GRAPH_TARGET_FIELD_TYPE_INVALID/);
  });
});
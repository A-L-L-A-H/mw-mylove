import { describe, expect, test } from "bun:test";
import {
  renderPivot,
  type PivotFieldDescriptor,
  type PivotRegistry,
} from "../src/pivot-renderer.ts";

const fieldDescriptors: readonly PivotFieldDescriptor[] = Object.freeze([
  { name: "category", label: "Category", type: "row" },
  { name: "status", label: "Status", type: "col" },
  { name: "amount", label: "Amount", type: "value" },
  { name: "text_field", label: "Text", type: "text" },
]);

const registry: PivotRegistry = Object.freeze({ fieldDescriptors });

const rows: readonly Record<string, string | number | boolean | null | undefined>[] = Object.freeze([
  { category: "A", status: "open", amount: 100, text_field: "x" },
  { category: "A", status: "closed", amount: 200, text_field: "y" },
  { category: "B", status: "open", amount: 300, text_field: "z" },
]);

describe("pivot renderer (W109)", () => {
  test("W5.7 pivot returns grouped counts", () => {
    const rendered = renderPivot({
      rowFields: ["category"],
      colFields: ["status"],
      valueFields: ["amount"],
      registry,
      rows,
    });

    expect(rendered.rowHeaders).toEqual(["A", "B"]);
    expect(rendered.colHeaders).toEqual(["closed", "open"]);
    expect(rendered.cells).toEqual([
      { rowKey: "A", colKey: "closed", value: 200 },
      { rowKey: "A", colKey: "open", value: 100 },
      { rowKey: "B", colKey: "closed", value: 0 },
      { rowKey: "B", colKey: "open", value: 300 },
    ]);
    expect(rendered.server).toEqual({ applied: true });
  });

  test("W5.7 row headers derived from registry fields", () => {
    const rendered = renderPivot({
      rowFields: ["category"],
      colFields: ["status"],
      valueFields: ["amount"],
      registry,
      rows,
    });

    expect(rendered.rowHeaders).toContain("A");
    expect(rendered.rowHeaders).toContain("B");
  });

  test("W5.7 unknown row field is rejected", () => {
    expect(() =>
      renderPivot({
        rowFields: ["missing"],
        colFields: ["status"],
        valueFields: ["amount"],
        registry,
        rows,
      }),
    ).toThrow(/PIVOT_ROW_FIELD_UNKNOWN/);
  });

  test("W5.7 unknown col field is rejected", () => {
    expect(() =>
      renderPivot({
        rowFields: ["category"],
        colFields: ["missing"],
        valueFields: ["amount"],
        registry,
        rows,
      }),
    ).toThrow(/PIVOT_COL_FIELD_UNKNOWN/);
  });

  test("W5.7 unknown value field is rejected", () => {
    expect(() =>
      renderPivot({
        rowFields: ["category"],
        colFields: ["status"],
        valueFields: ["missing"],
        registry,
        rows,
      }),
    ).toThrow(/PIVOT_VALUE_FIELD_UNKNOWN/);
  });

  test("W5.7 non-numeric value field is rejected", () => {
    expect(() =>
      renderPivot({
        rowFields: ["category"],
        colFields: ["status"],
        valueFields: ["text_field"],
        registry,
        rows,
      }),
    ).toThrow(/PIVOT_VALUE_FIELD_TYPE_INVALID/);
  });
});
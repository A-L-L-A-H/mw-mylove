import { describe, expect, test } from "bun:test";
import type { ViewDescriptor } from "../../views/src/view-descriptor-parser.ts";
import { renderPivotView } from "../src/pivot-renderer.ts";

const descriptor: ViewDescriptor = {
  viewType: "pivot",
  model: "sale.order",
  root: {
    tag: "pivot",
    attrs: { string: "Sales Analysis" },
    children: [
      { tag: "field", attrs: { name: "team_id", type: "row" }, children: [] },
      {
        tag: "field",
        attrs: { name: "amount_total", type: "measure" },
        children: [],
      },
    ],
  },
};

describe("W5.7 pivot renderer", () => {
  test("pivot returns grouped counts and row headers derived from registry fields", () => {
    const rendered = renderPivotView({
      descriptor,
      fieldsMeta: {
        team_id: { string: "Sales Team", type: "many2one" },
        amount_total: { string: "Total", type: "float" },
      },
      groupedRows: [
        { rowKey: "Europe", count: 5, values: { amount_total: 1200 } },
        { rowKey: "APAC", count: 3, values: { amount_total: 900 } },
      ],
    });

    expect(rendered.rowHeaders).toEqual([
      { name: "team_id", label: "Sales Team" },
    ]);
    expect(rendered.rows.map((r) => r.count)).toEqual([5, 3]);
  });
});

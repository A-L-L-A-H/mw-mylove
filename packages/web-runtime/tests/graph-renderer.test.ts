import { describe, expect, test } from "bun:test";
import type { ViewDescriptor } from "../../views/src/view-descriptor-parser.ts";
import {
  GraphNonStoredGroupError,
  renderGraphView,
} from "../src/graph-renderer.ts";

const descriptor: ViewDescriptor = {
  viewType: "graph",
  model: "sale.order",
  root: {
    tag: "graph",
    attrs: {},
    children: [
      { tag: "field", attrs: { name: "state", type: "row" }, children: [] },
      {
        tag: "field",
        attrs: { name: "amount_total", type: "measure" },
        children: [],
      },
    ],
  },
};

describe("W5.7 graph renderer", () => {
  test("graph uses readGroup aggregation", () => {
    let called = false;
    const rendered = renderGraphView({
      descriptor,
      fieldsMeta: {
        state: { store: true, type: "selection" },
        amount_total: { store: true, type: "float" },
      },
      readGroup: ({ model, groupBy, measures }) => {
        called = true;
        expect(model).toBe("sale.order");
        expect(groupBy).toBe("state");
        expect(measures).toEqual(["amount_total"]);
        return [
          { groupKey: "sale", count: 3, aggregates: { amount_total: 450 } },
        ];
      },
    });

    expect(called).toBe(true);
    expect(rendered.series).toEqual([
      { groupKey: "sale", count: 3, aggregates: { amount_total: 450 } },
    ]);
  });

  test("non stored computed group fails with typed error", () => {
    expect(() =>
      renderGraphView({
        descriptor,
        fieldsMeta: {
          state: { store: false, type: "selection" },
        },
        readGroup: () => [],
      }),
    ).toThrow(GraphNonStoredGroupError);
  });
});

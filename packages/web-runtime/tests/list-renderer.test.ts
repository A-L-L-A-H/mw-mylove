import { describe, expect, test } from "bun:test";
import type { ViewDescriptor } from "../../views/src/view-descriptor-parser.ts";
import { renderListView } from "../src/list-renderer.ts";

const descriptor: ViewDescriptor = {
  viewType: "list",
  model: "res.partner",
  root: {
    tag: "list",
    attrs: { string: "Partners" },
    children: [
      { tag: "field", attrs: { name: "name" }, children: [] },
      {
        tag: "field",
        attrs: { name: "email", string: "Work Email" },
        children: [],
      },
    ],
  },
};

describe("W5.5 list renderer", () => {
  test("list renders columns from metadata", () => {
    const rendered = renderListView({
      descriptor,
      fieldsMeta: {
        name: { string: "Full Name", type: "char" },
        email: { string: "Email", type: "char" },
      },
      rows: [{ id: 1, name: "Alice", email: "alice@example.com" }],
      totalCount: 1,
      limit: 20,
      offset: 0,
    });

    expect(rendered.columns).toEqual([
      { name: "name", label: "Full Name", type: "char" },
      { name: "email", label: "Work Email", type: "char" },
    ]);
  });

  test("pagination limit applied server side", () => {
    const serverPage = [
      { id: 1, name: "A" },
      { id: 2, name: "B" },
      { id: 3, name: "C" },
    ];
    const rendered = renderListView({
      descriptor,
      fieldsMeta: {},
      rows: serverPage,
      totalCount: 50,
      limit: 2,
      offset: 10,
    });

    expect(rendered.rows.length).toBe(2);
    expect(rendered.pagination).toEqual({
      totalCount: 50,
      limit: 2,
      offset: 10,
    });
  });
});

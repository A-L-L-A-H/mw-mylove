import { describe, expect, test } from "bun:test";
import type { ViewDescriptor } from "../../views/src/view-descriptor-parser.ts";
import { renderSearchView } from "../src/search-renderer.ts";

const descriptor: ViewDescriptor = {
  viewType: "search",
  model: "res.partner",
  root: {
    tag: "search",
    attrs: { string: "Search Partners" },
    children: [
      { tag: "field", attrs: { name: "name" }, children: [] },
      { tag: "field", attrs: { name: "secret_token" }, children: [] },
    ],
  },
};

describe("W5.5 search renderer", () => {
  test("search renders searchable fields", () => {
    const rendered = renderSearchView({
      descriptor,
      fieldsMeta: {
        name: { string: "Name", type: "char", searchable: true },
        secret_token: { string: "Secret", type: "char", searchable: false },
      },
      savedFilters: [],
      currentUserId: "user-1",
    });

    expect(rendered.fields).toEqual([
      { name: "name", label: "Name", type: "char" },
    ]);
  });

  test("saved filter loads under user scope", () => {
    const rendered = renderSearchView({
      descriptor,
      fieldsMeta: { name: { string: "Name", type: "char" } },
      savedFilters: [
        {
          id: "f1",
          name: "My VIPs",
          userId: "user-1",
          model: "res.partner",
          domain: [["vip", "=", true]],
        },
        {
          id: "f2",
          name: "Other User Filter",
          userId: "user-2",
          model: "res.partner",
          domain: [["active", "=", false]],
        },
        {
          id: "f3",
          name: "Other Model Filter",
          userId: "user-1",
          model: "sale.order",
          domain: [],
        },
      ],
      currentUserId: "user-1",
    });

    expect(rendered.savedFilters.map((f) => f.id)).toEqual(["f1"]);
  });
});

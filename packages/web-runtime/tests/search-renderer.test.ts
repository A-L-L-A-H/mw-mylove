import { describe, expect, test } from "bun:test";
import {
  renderSearch,
  type SavedFilterDescriptor,
  type SearchFieldDescriptor,
} from "../src/search-renderer.ts";

const fields: readonly SearchFieldDescriptor[] = Object.freeze([
  { name: "title", label: "Title", searchable: true },
  { name: "secret", label: "Secret", searchable: false },
  { name: "code", label: "Code", searchable: true },
]);

const savedFilters: readonly SavedFilterDescriptor[] = Object.freeze([
  { id: "f1", name: "Mine", owner: "user-1", terms: ["open"] },
  { id: "f2", name: "Other", owner: "user-2", terms: ["closed"] },
]);

describe("search renderer (W105)", () => {
  test("W5.5 search renders searchable fields", () => {
    const renderedSearch = renderSearch({ fields, savedFilters, viewer: "user-1" });

    expect(renderedSearch.fields).toEqual([
      { name: "title", label: "Title" },
      { name: "code", label: "Code" },
    ]);
  });

  test("W5.5 saved filter loads under user scope", () => {
    const renderedSearch = renderSearch({ fields, savedFilters, viewer: "user-1" });

    expect(renderedSearch.savedFilters).toEqual([{ id: "f1", name: "Mine", terms: ["open"] }]);
    expect(renderedSearch.server).toEqual({ scope: "user-1", applied: true });
  });

  test("W5.5 empty viewer scope hides all saved filters", () => {
    const renderedSearch = renderSearch({ fields, savedFilters, viewer: "anonymous" });

    expect(renderedSearch.savedFilters).toEqual([]);
  });

  test("W5.5 duplicate field name is rejected", () => {
    expect(() =>
      renderSearch({
        fields: [
          { name: "title", label: "Title", searchable: true },
          { name: "title", label: "Title again", searchable: true },
        ],
        savedFilters,
        viewer: "user-1",
      }),
    ).toThrow(/SEARCH_RENDER_FIELD_NAME_INVALID/);
  });

  test("W5.5 duplicate saved filter id is rejected", () => {
    expect(() =>
      renderSearch({
        fields,
        savedFilters: [
          { id: "f1", name: "A", owner: "user-1", terms: [] },
          { id: "f1", name: "B", owner: "user-1", terms: [] },
        ],
        viewer: "user-1",
      }),
    ).toThrow(/SEARCH_RENDER_FILTER_ID_INVALID/);
  });
});

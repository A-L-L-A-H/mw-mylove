import { describe, expect, test } from "bun:test";
import { renderList, type ListMetadataField, type ListRenderRow } from "../src/list-renderer.ts";

const fields: readonly ListMetadataField[] = Object.freeze([
  { name: "title", label: "Title" },
  { name: "code", label: "Code" },
]);

const rows: readonly ListRenderRow[] = Object.freeze([
  { title: "Alpha", code: "A-1" },
  { title: "Beta", code: "B-1" },
  { title: "Gamma", code: "C-1" },
]);

describe("list renderer (W103)", () => {
  test("W5.5 list renders columns from metadata", () => {
    const rendered = renderList({ fields, rows, limit: 10 });

    expect(rendered.columns).toEqual(fields);
    expect(rendered.rows[0]?.cells).toEqual([
      { column: "title", label: "Title", value: "Alpha" },
      { column: "code", label: "Code", value: "A-1" },
    ]);
  });

  test("W5.5 pagination limit applied server side", () => {
    const rendered = renderList({ fields, rows, limit: 2 });

    expect(rendered.rows).toHaveLength(2);
    expect(rendered.rows[1]?.cells[0]?.value).toBe("Beta");
    expect(rendered.server).toEqual({ limit: 2, offset: 0, applied: true });
  });

  test("W5.5 pagination offset applied server side", () => {
    const rendered = renderList({ fields, rows, limit: 1, offset: 1 });

    expect(rendered.rows).toHaveLength(1);
    expect(rendered.rows[0]?.cells[0]?.value).toBe("Beta");
    expect(rendered.server.offset).toBe(1);
  });

  test("W5.5 invalid pagination values are rejected", () => {
    expect(() => renderList({ fields, rows, limit: 0 })).toThrow(/LIST_RENDER_LIMIT_INVALID/);
    expect(() => renderList({ fields, rows, limit: 10, offset: -1 })).toThrow(
      /LIST_RENDER_OFFSET_INVALID/,
    );
  });
});

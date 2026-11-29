import { describe, expect, test } from "bun:test";
import {
  renderKanban,
  type KanbanCardTemplate,
  type KanbanColumnDescriptor,
  type KanbanFieldDescriptor,
  type KanbanRegistry,
} from "../src/kanban-renderer.ts";

const fieldDescriptors: readonly KanbanFieldDescriptor[] = Object.freeze([
  { name: "title", label: "Title", type: "text" },
  { name: "status", label: "Status", type: "status" },
  { name: "amount", label: "Amount", type: "number" },
]);

const registry: KanbanRegistry = Object.freeze({ fieldDescriptors });

const columns: readonly KanbanColumnDescriptor[] = Object.freeze([
  { name: "open", label: "Open", statusValue: "open" },
  { name: "closed", label: "Closed", statusValue: "closed" },
]);

const cardTemplate: KanbanCardTemplate = Object.freeze({ fields: ["title", "amount"] });

const rows: readonly Record<string, string | number | boolean | null | undefined>[] = Object.freeze([
  { title: "Alpha", status: "open", amount: 100 },
  { title: "Beta", status: "closed", amount: 200 },
  { title: "Gamma", status: "open", amount: 300 },
]);

describe("kanban renderer (W106)", () => {
  test("W5.6 kanban groups by status field", () => {
    const rendered = renderKanban({ columns, cardTemplate, registry, rows });

    expect(rendered.columns).toHaveLength(2);
    expect(rendered.columns[0].name).toBe("open");
    expect(rendered.columns[0].cards).toHaveLength(2);
    expect(rendered.columns[0].cards[0].fields).toEqual([
      { name: "title", label: "Title", value: "Alpha" },
      { name: "amount", label: "Amount", value: "100" },
    ]);
    expect(rendered.columns[1].cards).toHaveLength(1);
    expect(rendered.columns[1].cards[0].fields[0].value).toBe("Beta");
    expect(rendered.server).toEqual({ applied: true });
  });

  test("W5.6 card template validated against registry", () => {
    expect(() =>
      renderKanban({
        columns,
        cardTemplate: { fields: ["missing"] },
        registry,
        rows,
      }),
    ).toThrow(/KANBAN_CARD_TEMPLATE_FIELD_UNKNOWN/);
  });

  test("W5.6 missing status field in registry is rejected", () => {
    expect(() =>
      renderKanban({
        columns,
        cardTemplate,
        registry: { fieldDescriptors: [{ name: "title", label: "Title", type: "text" }] },
        rows,
      }),
    ).toThrow(/KANBAN_STATUS_FIELD_MISSING/);
  });

  test("W5.6 card fields include only template fields", () => {
    const rendered = renderKanban({ columns, cardTemplate, registry, rows });

    for (const column of rendered.columns) {
      for (const card of column.cards) {
        const fieldNames = card.fields.map((f) => f.name);
        expect(fieldNames).toEqual(["title", "amount"]);
      }
    }
  });
});
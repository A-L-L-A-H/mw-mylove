import { describe, expect, test } from "bun:test";
import type { ViewDescriptor } from "../../views/src/view-descriptor-parser.ts";
import { renderKanbanView } from "../src/kanban-renderer.ts";

const validDescriptor: ViewDescriptor = {
  viewType: "kanban",
  model: "crm.lead",
  root: {
    tag: "kanban",
    attrs: { default_group_by: "state", template: "lead-card" },
    children: [
      { tag: "field", attrs: { name: "name" }, children: [] },
      { tag: "field", attrs: { name: "state" }, children: [] },
    ],
  },
};

describe("W5.6 kanban renderer", () => {
  test("kanban groups by status field", () => {
    const rendered = renderKanbanView({
      descriptor: validDescriptor,
      records: [
        { id: 1, name: "Lead A", state: "new" },
        { id: 2, name: "Lead B", state: "won" },
        { id: 3, name: "Lead C", state: "new" },
      ],
      registeredTemplates: ["lead-card"],
    });

    expect(rendered.groupBy).toBe("state");
    expect(rendered.columns.length).toBe(2);
    expect(rendered.columns[0]?.key).toBe("new");
    expect(rendered.columns[0]?.records.length).toBe(2);
    expect(rendered.columns[1]?.key).toBe("won");
    expect(rendered.columns[1]?.records.length).toBe(1);
  });

  test("card template validated against registry", () => {
    expect(() =>
      renderKanbanView({
        descriptor: validDescriptor,
        records: [],
        registeredTemplates: ["other-card"],
      }),
    ).toThrow("KANBAN_TEMPLATE_UNREGISTERED");
  });
});

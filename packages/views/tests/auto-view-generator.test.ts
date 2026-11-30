import { describe, expect, test } from "bun:test";
import { generateDefaultViews } from "../src/auto-view-generator.ts";

describe("W5.4 auto-view generator", () => {
  test("generator emits list, form, and search for simple model", () => {
    const views = generateDefaultViews({
      model: "res.partner",
      fields: [
        { name: "name", type: "char", string: "Name" },
        { name: "email", type: "char", string: "Email" },
      ],
    });

    expect(views.list.viewType).toBe("list");
    expect(views.list.model).toBe("res.partner");
    expect(views.list.root.children.map((c) => c.attrs.name)).toEqual([
      "name",
      "email",
    ]);

    expect(views.form.viewType).toBe("form");
    expect(views.form.root.tag).toBe("form");
    expect(views.form.root.children[0]?.tag).toBe("sheet");

    expect(views.search.viewType).toBe("search");
    expect(views.search.root.children.length).toBe(2);
    expect(views.kanban).toBeUndefined();
  });

  test("kanban emitted only with title and status fields", () => {
    const withoutStatus = generateDefaultViews({
      model: "crm.note",
      fields: [{ name: "title", type: "char" }],
    });
    expect(withoutStatus.kanban).toBeUndefined();

    const withTitleAndStatus = generateDefaultViews({
      model: "crm.lead",
      fields: [
        { name: "name", type: "char" },
        { name: "state", type: "selection" },
        { name: "amount", type: "float" },
      ],
    });
    expect(withTitleAndStatus.kanban).toBeDefined();
    expect(withTitleAndStatus.kanban?.viewType).toBe("kanban");
    expect(withTitleAndStatus.kanban?.root.attrs.default_group_by).toBe(
      "state",
    );
    expect(
      withTitleAndStatus.kanban?.root.children.map((c) => c.attrs.name),
    ).toEqual(["name", "state"]);
  });
});

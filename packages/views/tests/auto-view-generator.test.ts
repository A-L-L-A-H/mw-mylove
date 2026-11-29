import { describe, expect, test } from "bun:test";
import { generateDefaultViews, type GeneratedView } from "../src/auto-view-generator.ts";
import { parseViewDescriptor, type ViewNode } from "../src/view-descriptor-parser.ts";
import type { ViewFieldDefinition, ViewModelDefinition } from "../src/view-validator.ts";

function model(fields: Record<string, ViewFieldDefinition>): ViewModelDefinition {
  return { name: "course", fields };
}

function fieldNames(node: ViewNode): string[] {
  const names: string[] = [];
  if (node.tag === "field" && node.attrs.name !== undefined) {
    names.push(node.attrs.name);
  }
  for (const child of node.children) {
    names.push(...fieldNames(child));
  }
  return names;
}

function viewKinds(views: readonly GeneratedView[]): string[] {
  return views.map((view) => view.kind);
}

describe("auto view generator (W101)", () => {
  test("W5.4 generator emits list form search for simple model", () => {
    const simpleModel = model({
      title: { type: "char", label: "Title" },
      code: { type: "char" },
      notes: { type: "text" },
    });

    const views = generateDefaultViews(simpleModel);

    expect(viewKinds(views)).toEqual(["form", "list", "search"]);
    expect(views.map((view) => view.name)).toEqual(["course.form", "course.list", "course.search"]);
    expect(views[0]?.kind).toBe("form");
    expect(views[1]?.kind).toBe("list");
    expect(views[2]?.kind).toBe("search");
    expect(parseViewDescriptor(views[0]!.arch).root.tag).toBe("form");
    expect(parseViewDescriptor(views[1]!.arch).root.tag).toBe("list");
    expect(parseViewDescriptor(views[2]!.arch).root.attrs.class).toBe("search");
    expect(fieldNames(parseViewDescriptor(views[0]!.arch).root)).toEqual(["title", "code", "notes"]);
    expect(fieldNames(parseViewDescriptor(views[1]!.arch).root)).toEqual(["title", "code", "notes"]);
    expect(fieldNames(parseViewDescriptor(views[2]!.arch).root)).toEqual(["title", "code", "notes"]);
  });

  test("W5.4 kanban emitted only with title and status fields", () => {
    const kanbanModel = model({
      title: { type: "char" },
      status: { type: "selection" },
      notes: { type: "text" },
    });

    const views = generateDefaultViews(kanbanModel);
    const kanbanView = views.find((view) => view.kind === "kanban");
    const kanbanRoot = kanbanView === undefined ? undefined : parseViewDescriptor(kanbanView.arch).root;

    expect(viewKinds(views)).toEqual(["form", "list", "search", "kanban"]);
    expect(kanbanRoot?.tag).toBe("list");
    expect(kanbanRoot?.attrs.view).toBe("kanban");
    expect(kanbanRoot?.attrs.group_by).toBe("status");
    expect(kanbanRoot === undefined ? [] : fieldNames(kanbanRoot)).toEqual(["title", "status"]);
  });

  test("W5.4 kanban accepts state as status field", () => {
    const stateModel = model({
      title: { type: "char" },
      state: { type: "selection" },
    });

    const views = generateDefaultViews(stateModel);
    const kanbanView = views.find((view) => view.kind === "kanban");
    const kanbanRoot = kanbanView === undefined ? undefined : parseViewDescriptor(kanbanView.arch).root;

    expect(kanbanRoot?.attrs.group_by).toBe("state");
  });

  test("W5.4 kanban omitted when title is missing", () => {
    const untitledModel = model({
      code: { type: "char" },
      status: { type: "selection" },
    });

    const views = generateDefaultViews(untitledModel);

    expect(views.some((view) => view.kind === "kanban")).toBe(false);
  });

  test("W5.4 kanban omitted when status is missing", () => {
    const untrackedModel = model({
      title: { type: "char" },
      code: { type: "char" },
    });

    const views = generateDefaultViews(untrackedModel);

    expect(views.some((view) => view.kind === "kanban")).toBe(false);
  });
});

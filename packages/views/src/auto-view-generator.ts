import type { ViewNode, ViewNodeTag } from "./view-descriptor-parser.ts";
import type { ViewFieldDefinition, ViewModelDefinition } from "./view-validator.ts";

export type GeneratedViewKind = "form" | "list" | "search" | "kanban";

export interface GeneratedView {
  readonly kind: GeneratedViewKind;
  readonly name: string;
  readonly arch: readonly ViewNode[];
}

interface KanbanFields {
  readonly titleField: string;
  readonly statusField: string;
}

const TITLE_FIELD_NAME = "title";
const STATUS_FIELD_NAMES: readonly string[] = ["status", "state"];

function createNode(
  tag: ViewNodeTag,
  attrs: Record<string, string>,
  children: readonly ViewNode[] = [],
): ViewNode {
  return { tag, attrs, children: Object.freeze(children) };
}

function normalizeModelName(modelName: string): string {
  return modelName.replace(/[^A-Za-z0-9_]+/g, "_");
}

function generatedName(model: ViewModelDefinition, kind: GeneratedViewKind): string {
  return `${normalizeModelName(model.name)}.${kind}`;
}

function createFieldNode(fieldName: string, fieldDefinition: ViewFieldDefinition): ViewNode {
  const attrs: Record<string, string> = {
    name: fieldName,
    widget: fieldDefinition.type,
  };
  if (fieldDefinition.label !== undefined) {
    attrs.string = fieldDefinition.label;
  }
  return createNode("field", attrs);
}

function createFieldNodes(model: ViewModelDefinition): readonly ViewNode[] {
  return Object.entries(model.fields).map(([fieldName, fieldDefinition]) =>
    createFieldNode(fieldName, fieldDefinition),
  );
}

function buildFormView(model: ViewModelDefinition): ViewNode {
  return createNode(
    "form",
    { string: generatedName(model, "form") },
    createFieldNodes(model),
  );
}

function buildListView(model: ViewModelDefinition): ViewNode {
  return createNode(
    "list",
    { string: generatedName(model, "list") },
    createFieldNodes(model),
  );
}

function buildSearchView(model: ViewModelDefinition): ViewNode {
  return createNode(
    "form",
    { string: generatedName(model, "search"), class: "search" },
    createFieldNodes(model),
  );
}

function findKanbanFields(model: ViewModelDefinition): KanbanFields | null {
  if (!Object.prototype.hasOwnProperty.call(model.fields, TITLE_FIELD_NAME)) {
    return null;
  }
  const statusField = STATUS_FIELD_NAMES.find((candidate) =>
    Object.prototype.hasOwnProperty.call(model.fields, candidate),
  );
  if (statusField === undefined) {
    return null;
  }
  return { titleField: TITLE_FIELD_NAME, statusField };
}

function buildKanbanView(
  model: ViewModelDefinition,
  kanbanFields: KanbanFields,
): ViewNode {
  return createNode(
    "list",
    {
      string: generatedName(model, "kanban"),
      view: "kanban",
      group_by: kanbanFields.statusField,
    },
    [
      createFieldNode(kanbanFields.titleField, model.fields[kanbanFields.titleField]!),
      createFieldNode(kanbanFields.statusField, model.fields[kanbanFields.statusField]!),
    ],
  );
}

export function generateDefaultViews(model: ViewModelDefinition): readonly GeneratedView[] {
  const views: GeneratedView[] = [
    { kind: "form", name: generatedName(model, "form"), arch: Object.freeze([buildFormView(model)]) },
    { kind: "list", name: generatedName(model, "list"), arch: Object.freeze([buildListView(model)]) },
    { kind: "search", name: generatedName(model, "search"), arch: Object.freeze([buildSearchView(model)]) },
  ];
  const kanbanFields = findKanbanFields(model);
  if (kanbanFields !== null) {
    views.push({
      kind: "kanban",
      name: generatedName(model, "kanban"),
      arch: Object.freeze([buildKanbanView(model, kanbanFields)]),
    });
  }
  return Object.freeze(views);
}

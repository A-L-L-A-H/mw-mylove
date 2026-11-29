import type { ViewDescriptor, ViewNode } from "./view-descriptor-parser.ts";

export interface AutoViewFieldInput {
  readonly name: string;
  readonly type: string;
  readonly string?: string;
  readonly searchable?: boolean;
}

export interface AutoViewModelInput {
  readonly model: string;
  readonly fields: readonly AutoViewFieldInput[];
}

export interface GeneratedDefaultViews {
  readonly list: ViewDescriptor;
  readonly form: ViewDescriptor;
  readonly search: ViewDescriptor;
  readonly kanban?: ViewDescriptor;
}

function makeFieldNode(field: AutoViewFieldInput): ViewNode {
  return {
    tag: "field",
    attrs: field.string
      ? { name: field.name, string: field.string }
      : { name: field.name },
    children: [],
  };
}

export function generateDefaultViews(
  input: AutoViewModelInput,
): GeneratedDefaultViews {
  const listRoot: ViewNode = {
    tag: "list",
    attrs: { string: input.model },
    children: input.fields.map(makeFieldNode),
  };

  const formRoot: ViewNode = {
    tag: "form",
    attrs: { string: input.model },
    children: [
      {
        tag: "sheet",
        attrs: {},
        children: [
          {
            tag: "group",
            attrs: {},
            children: input.fields.map(makeFieldNode),
          },
        ],
      },
    ],
  };

  const searchFields = input.fields.filter(
    (f) => f.searchable !== false,
  );
  const searchRoot: ViewNode = {
    tag: "search",
    attrs: { string: input.model },
    children: searchFields.map(makeFieldNode),
  };

  const result: GeneratedDefaultViews = {
    list: {
      viewType: "list",
      model: input.model,
      root: listRoot,
    },
    form: {
      viewType: "form",
      model: input.model,
      root: formRoot,
    },
    search: {
      viewType: "search",
      model: input.model,
      root: searchRoot,
    },
  };

  const hasTitle = input.fields.some(
    (f) => f.name === "name" || f.name === "title",
  );
  const hasStatus = input.fields.some(
    (f) => f.name === "state" || f.name === "status" || f.name === "stage_id",
  );

  if (hasTitle && hasStatus) {
    const titleField = input.fields.find(
      (f) => f.name === "name" || f.name === "title",
    )!;
    const statusField = input.fields.find(
      (f) => f.name === "state" || f.name === "status" || f.name === "stage_id",
    )!;

    return {
      ...result,
      kanban: {
        viewType: "kanban",
        model: input.model,
        root: {
          tag: "kanban",
          attrs: { default_group_by: statusField.name },
          children: [makeFieldNode(titleField), makeFieldNode(statusField)],
        },
      },
    };
  }

  return result;
}

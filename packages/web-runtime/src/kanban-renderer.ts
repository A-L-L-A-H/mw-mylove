import type { ViewDescriptor } from "../../views/src/view-descriptor-parser.ts";

export interface KanbanRenderInput {
  readonly descriptor: ViewDescriptor;
  readonly records: readonly Readonly<Record<string, unknown>>[];
  readonly registeredTemplates: readonly string[];
}

export interface KanbanColumn {
  readonly key: string;
  readonly records: readonly Readonly<Record<string, unknown>>[];
}

export interface RenderedKanbanView {
  readonly model: string;
  readonly groupBy: string;
  readonly templateName: string;
  readonly columns: readonly KanbanColumn[];
}

export function renderKanbanView(input: KanbanRenderInput): RenderedKanbanView {
  const groupBy = input.descriptor.root.attrs.default_group_by;
  if (!groupBy) {
    throw new Error("KANBAN_GROUP_BY_REQUIRED: default_group_by is required");
  }

  const templateName = input.descriptor.root.attrs.template ?? "default-card";
  if (!input.registeredTemplates.includes(templateName)) {
    throw new Error(
      `KANBAN_TEMPLATE_UNREGISTERED: template '${templateName}' is not registered`,
    );
  }

  const grouped = new Map<string, Readonly<Record<string, unknown>>[]>();
  for (const record of input.records) {
    const rawKey = record[groupBy];
    const key =
      typeof rawKey === "string" ||
      typeof rawKey === "number" ||
      typeof rawKey === "boolean"
        ? String(rawKey)
        : "unassigned";
    const bucket = grouped.get(key);
    if (bucket) {
      bucket.push(record);
    } else {
      grouped.set(key, [record]);
    }
  }

  const columns: KanbanColumn[] = [...grouped.entries()].map(
    ([key, records]) => ({ key, records }),
  );

  return {
    model: input.descriptor.model ?? "",
    groupBy,
    templateName,
    columns,
  };
}

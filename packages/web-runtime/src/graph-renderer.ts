import type { ViewDescriptor } from "../../views/src/view-descriptor-parser.ts";

export class GraphNonStoredGroupError extends TypeError {
  public readonly fieldName: string;
  public constructor(fieldName: string) {
    super(
      `GRAPH_NON_STORED_GROUP: cannot group by non-stored computed field '${fieldName}'`,
    );
    this.name = "GraphNonStoredGroupError";
    this.fieldName = fieldName;
  }
}

export interface GraphFieldMeta {
  readonly store?: boolean;
  readonly type?: string;
}

export interface ReadGroupRow {
  readonly groupKey: string;
  readonly count: number;
  readonly aggregates: Readonly<Record<string, number>>;
}

export type ReadGroupFn = (params: {
  readonly model: string;
  readonly groupBy: string;
  readonly measures: readonly string[];
}) => readonly ReadGroupRow[];

export interface GraphRenderInput {
  readonly descriptor: ViewDescriptor;
  readonly fieldsMeta: Readonly<Record<string, GraphFieldMeta>>;
  readonly readGroup: ReadGroupFn;
}

export interface RenderedGraphView {
  readonly model: string;
  readonly groupBy: string;
  readonly measures: readonly string[];
  readonly series: readonly ReadGroupRow[];
}

export function renderGraphView(input: GraphRenderInput): RenderedGraphView {
  const rowNode = input.descriptor.root.children.find(
    (n) =>
      n.tag === "field" &&
      n.attrs.type === "row" &&
      typeof n.attrs.name === "string",
  );
  const groupBy = rowNode?.attrs.name ?? input.descriptor.root.attrs.group_by;
  if (!groupBy) {
    throw new TypeError(
      "GRAPH_GROUP_BY_REQUIRED: group_by or row field is required",
    );
  }

  const groupMeta = input.fieldsMeta[groupBy];
  if (groupMeta && groupMeta.store === false) {
    throw new GraphNonStoredGroupError(groupBy);
  }

  const measures = input.descriptor.root.children
    .filter(
      (n) =>
        n.tag === "field" &&
        n.attrs.type === "measure" &&
        typeof n.attrs.name === "string",
    )
    .map((n) => n.attrs.name ?? "");

  const series = input.readGroup({
    model: input.descriptor.model ?? "",
    groupBy,
    measures,
  });

  return {
    model: input.descriptor.model ?? "",
    groupBy,
    measures,
    series,
  };
}

import type { ViewDescriptor } from "../../views/src/view-descriptor-parser.ts";

export interface ListColumn {
  readonly name: string;
  readonly label: string;
  readonly type: string;
}

export interface ListFieldMeta {
  readonly string?: string;
  readonly type?: string;
}

export interface ListRenderInput {
  readonly descriptor: ViewDescriptor;
  readonly fieldsMeta: Readonly<Record<string, ListFieldMeta>>;
  readonly rows: readonly Readonly<Record<string, unknown>>[];
  readonly totalCount: number;
  readonly limit: number;
  readonly offset: number;
}

export interface RenderedListView {
  readonly model: string;
  readonly columns: readonly ListColumn[];
  readonly rows: readonly Readonly<Record<string, unknown>>[];
  readonly pagination: {
    readonly totalCount: number;
    readonly limit: number;
    readonly offset: number;
  };
}

export function renderListView(input: ListRenderInput): RenderedListView {
  const columns: ListColumn[] = input.descriptor.root.children
    .filter(
      (node) => node.tag === "field" && typeof node.attrs.name === "string",
    )
    .map((node) => {
      const name = node.attrs.name ?? "";
      const meta = input.fieldsMeta[name];
      return {
        name,
        label: node.attrs.string ?? meta?.string ?? name,
        type: meta?.type ?? "char",
      };
    });

  const safeLimit = Math.max(1, Math.floor(input.limit));
  const safeOffset = Math.max(0, Math.floor(input.offset));
  const boundedRows = input.rows.slice(0, safeLimit);

  return {
    model: input.descriptor.model ?? "",
    columns,
    rows: boundedRows,
    pagination: {
      totalCount: input.totalCount,
      limit: safeLimit,
      offset: safeOffset,
    },
  };
}

import type { ViewDescriptor } from "../../views/src/view-descriptor-parser.ts";

export interface PivotFieldMeta {
  readonly string?: string;
  readonly type?: string;
}

export interface PivotGroupRow {
  readonly rowKey: string;
  readonly count: number;
  readonly values: Readonly<Record<string, number>>;
}

export interface PivotRenderInput {
  readonly descriptor: ViewDescriptor;
  readonly fieldsMeta: Readonly<Record<string, PivotFieldMeta>>;
  readonly groupedRows: readonly PivotGroupRow[];
}

export interface RenderedPivotView {
  readonly model: string;
  readonly rowHeaders: readonly {
    readonly name: string;
    readonly label: string;
  }[];
  readonly rows: readonly PivotGroupRow[];
}

export function renderPivotView(input: PivotRenderInput): RenderedPivotView {
  const rowFields = input.descriptor.root.children
    .filter(
      (n) =>
        n.tag === "field" &&
        n.attrs.type === "row" &&
        typeof n.attrs.name === "string",
    )
    .map((n) => n.attrs.name ?? "");

  const rowHeaders = rowFields.map((name) => ({
    name,
    label: input.fieldsMeta[name]?.string ?? name,
  }));

  return {
    model: input.descriptor.model ?? "",
    rowHeaders,
    rows: input.groupedRows,
  };
}

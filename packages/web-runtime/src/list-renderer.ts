export interface ListMetadataField {
  readonly name: string;
  readonly label: string;
}

export interface ListRenderRow {
  readonly [fieldName: string]: string | number | boolean | null | undefined;
}

export interface ListRenderRequest {
  readonly fields: readonly ListMetadataField[];
  readonly rows: readonly ListRenderRow[];
  readonly limit: number;
  readonly offset?: number;
}

export interface RenderedListCell {
  readonly column: string;
  readonly label: string;
  readonly value: string;
}

export interface RenderedListRow {
  readonly cells: readonly RenderedListCell[];
}

export interface RenderedList {
  readonly columns: readonly ListMetadataField[];
  readonly rows: readonly RenderedListRow[];
  readonly server: {
    readonly limit: number;
    readonly offset: number;
    readonly applied: true;
  };
}

function formatCellValue(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value);
}

export function renderList(request: ListRenderRequest): RenderedList {
  if (!Number.isInteger(request.limit) || request.limit <= 0) {
    throw new RangeError("LIST_RENDER_LIMIT_INVALID");
  }
  const offset = request.offset ?? 0;
  if (!Number.isInteger(offset) || offset < 0) {
    throw new RangeError("LIST_RENDER_OFFSET_INVALID");
  }
  const pageRows = request.rows.slice(offset, offset + request.limit);
  return {
    columns: Object.freeze([...request.fields]),
    rows: Object.freeze(
      pageRows.map((row) =>
        Object.freeze({
          cells: Object.freeze(
            request.fields.map((field) =>
              Object.freeze({
                column: field.name,
                label: field.label,
                value: formatCellValue(row[field.name]),
              }),
            ),
          ),
        }),
      ),
    ),
    server: Object.freeze({ limit: request.limit, offset, applied: true as const }),
  };
}

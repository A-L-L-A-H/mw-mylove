export interface PivotFieldDescriptor {
  readonly name: string;
  readonly label: string;
  readonly type: "row" | "col" | "value" | "text" | "number" | "date";
}

export interface PivotRegistry {
  readonly fieldDescriptors: readonly PivotFieldDescriptor[];
}

export interface PivotRenderRequest {
  readonly rowFields: readonly string[];
  readonly colFields: readonly string[];
  readonly valueFields: readonly string[];
  readonly registry: PivotRegistry;
  readonly rows: readonly Record<string, string | number | boolean | null | undefined>[];
}

export interface PivotCell {
  readonly rowKey: string;
  readonly colKey: string;
  readonly value: number;
}

export interface RenderedPivot {
  readonly rowHeaders: readonly string[];
  readonly colHeaders: readonly string[];
  readonly cells: readonly PivotCell[];
  readonly server: {
    readonly applied: true;
  };
}

function validateFields(request: PivotRenderRequest): void {
  const fieldNames = new Set<string>();
  for (const field of request.registry.fieldDescriptors) {
    fieldNames.add(field.name);
  }

  for (const fieldName of request.rowFields) {
    if (!fieldNames.has(fieldName)) {
      throw new Error("PIVOT_ROW_FIELD_UNKNOWN");
    }
  }
  for (const fieldName of request.colFields) {
    if (!fieldNames.has(fieldName)) {
      throw new Error("PIVOT_COL_FIELD_UNKNOWN");
    }
  }
  for (const fieldName of request.valueFields) {
    if (!fieldNames.has(fieldName)) {
      throw new Error("PIVOT_VALUE_FIELD_UNKNOWN");
    }
    const field = request.registry.fieldDescriptors.find((f) => f.name === fieldName);
    if (field?.type !== "number" && field?.type !== "value") {
      throw new Error("PIVOT_VALUE_FIELD_TYPE_INVALID");
    }
  }
}

function formatCellValue(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value);
}

function computeRowKey(row: Record<string, string | number | boolean | null | undefined>, rowFields: readonly string[]): string {
  return rowFields.map((field) => formatCellValue(row[field])).join("|");
}

function computeColKey(row: Record<string, string | number | boolean | null | undefined>, colFields: readonly string[]): string {
  return colFields.map((field) => formatCellValue(row[field])).join("|");
}

export function renderPivot(request: PivotRenderRequest): RenderedPivot {
  validateFields(request);

  const rowHeadersSet = new Set<string>();
  const colHeadersSet = new Set<string>();
  const cellMap = new Map<string, Map<string, number>>();

  for (const row of request.rows) {
    const rowKey = computeRowKey(row, request.rowFields);
    const colKey = computeColKey(row, request.colFields);

    rowHeadersSet.add(rowKey);
    colHeadersSet.add(colKey);

    if (!cellMap.has(rowKey)) {
      cellMap.set(rowKey, new Map());
    }
    const rowMap = cellMap.get(rowKey)!;

    let value = 0;
    if (request.valueFields.length > 0) {
      const rawValue = row[request.valueFields[0]];
      if (typeof rawValue === "number") {
        value = rawValue;
      }
    }

    rowMap.set(colKey, (rowMap.get(colKey) ?? 0) + value);
  }

  const rowHeaders = Array.from(rowHeadersSet).sort();
  const colHeaders = Array.from(colHeadersSet).sort();
  const cells: PivotCell[] = [];

  for (const rowKey of rowHeaders) {
    const rowMap = cellMap.get(rowKey);
    if (rowMap) {
      for (const colKey of colHeaders) {
        cells.push({
          rowKey,
          colKey,
          value: rowMap.get(colKey) ?? 0,
        });
      }
    }
  }

  return {
    rowHeaders: Object.freeze(rowHeaders),
    colHeaders: Object.freeze(colHeaders),
    cells: Object.freeze(cells),
    server: Object.freeze({ applied: true as const }),
  };
}
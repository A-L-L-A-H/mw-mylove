export interface GraphFieldDescriptor {
  readonly name: string;
  readonly label: string;
  readonly type: "group" | "aggregation" | "text" | "number" | "date";
  readonly stored?: boolean;
}

export interface GraphGroupDescriptor {
  readonly field: string;
  readonly aggregation: "count" | "sum" | "avg" | "min" | "max";
  readonly targetField?: string;
}

export interface GraphRegistry {
  readonly fieldDescriptors: readonly GraphFieldDescriptor[];
}

export interface GraphRenderRequest {
  readonly groups: readonly GraphGroupDescriptor[];
  readonly registry: GraphRegistry;
  readonly rows: readonly Record<string, string | number | boolean | null | undefined>[];
}

export interface RenderedGraphGroup {
  readonly field: string;
  readonly value: string | number;
  readonly aggregations: readonly { readonly aggregation: string; readonly target: string; readonly value: number }[];
}

export interface RenderedGraph {
  readonly groups: readonly RenderedGraphGroup[];
  readonly server: {
    readonly applied: true;
  };
}

function validateGroups(request: GraphRenderRequest): void {
  const fieldNames = new Set<string>();
  for (const field of request.registry.fieldDescriptors) {
    fieldNames.add(field.name);
  }

  for (const group of request.groups) {
    if (!fieldNames.has(group.field)) {
      throw new Error("GRAPH_GROUP_FIELD_UNKNOWN");
    }
    const groupField = request.registry.fieldDescriptors.find((f) => f.name === group.field);
    if (groupField?.stored !== true) {
      throw new Error("GRAPH_GROUP_FIELD_NOT_STORED");
    }
    if (group.targetField) {
      if (!fieldNames.has(group.targetField)) {
        throw new Error("GRAPH_TARGET_FIELD_UNKNOWN");
      }
      const targetField = request.registry.fieldDescriptors.find((f) => f.name === group.targetField);
      if (!["number", "aggregation"].includes(targetField?.type ?? "")) {
        throw new Error("GRAPH_TARGET_FIELD_TYPE_INVALID");
      }
    }
  }
}

function formatCellValue(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value);
}

function computeAggregation(
  rows: readonly Record<string, string | number | boolean | null | undefined>[],
  targetField: string,
  aggregation: string,
): number {
  if (aggregation === "count") {
    return rows.length;
  }
  const values = rows
    .map((row) => row[targetField])
    .filter((v): v is number => typeof v === "number");

  if (values.length === 0) return 0;

  switch (aggregation) {
    case "sum":
      return values.reduce((a, b) => a + b, 0);
    case "avg":
      return values.reduce((a, b) => a + b, 0) / values.length;
    case "min":
      return Math.min(...values);
    case "max":
      return Math.max(...values);
    default:
      return 0;
  }
}

export function renderGraph(request: GraphRenderRequest): RenderedGraph {
  validateGroups(request);

  const groupByField = request.groups[0]?.field;
  if (!groupByField) {
    throw new Error("GRAPH_GROUP_REQUIRED");
  }

  const grouped = new Map<string | number, typeof request.rows>();
  for (const row of request.rows) {
    const key = row[groupByField];
    if (key !== null && key !== undefined) {
      const existing = grouped.get(key) ?? [];
      grouped.set(key, [...existing, row]);
    }
  }

  const groups = Array.from(grouped.entries()).map(([value, groupRows]) => {
    const aggregations = request.groups.flatMap((group) => {
      if (group.targetField) {
        return {
          aggregation: group.aggregation,
          target: group.targetField,
          value: computeAggregation(groupRows, group.targetField, group.aggregation),
        };
      }
      return {
        aggregation: group.aggregation,
        target: group.field,
        value: computeAggregation(groupRows, group.field, group.aggregation),
      };
    });

    return {
      field: groupByField,
      value: formatCellValue(value),
      aggregations,
    };
  });

  return {
    groups: Object.freeze(groups),
    server: Object.freeze({ applied: true as const }),
  };
}
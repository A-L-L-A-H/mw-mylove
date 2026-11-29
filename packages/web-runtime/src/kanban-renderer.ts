export interface KanbanFieldDescriptor {
  readonly name: string;
  readonly label: string;
  readonly type: "status" | "text" | "number" | "date";
}

export interface KanbanColumnDescriptor {
  readonly name: string;
  readonly label: string;
  readonly statusValue: string;
}

export interface KanbanCardTemplate {
  readonly fields: readonly string[];
}

export interface KanbanRegistry {
  readonly fieldDescriptors: readonly KanbanFieldDescriptor[];
}

export interface KanbanRenderRequest {
  readonly columns: readonly KanbanColumnDescriptor[];
  readonly cardTemplate: KanbanCardTemplate;
  readonly registry: KanbanRegistry;
  readonly rows: readonly Record<string, string | number | boolean | null | undefined>[];
}

export interface RenderedKanbanColumn {
  readonly name: string;
  readonly label: string;
  readonly statusValue: string;
  readonly cards: readonly RenderedKanbanCard[];
}

export interface RenderedKanbanCard {
  readonly id: string;
  readonly fields: readonly { readonly name: string; readonly label: string; readonly value: string }[];
}

export interface RenderedKanban {
  readonly columns: readonly RenderedKanbanColumn[];
  readonly server: {
    readonly applied: true;
  };
}

function validateCardTemplate(request: KanbanRenderRequest): void {
  const fieldNames = new Set<string>();
  for (const field of request.registry.fieldDescriptors) {
    fieldNames.add(field.name);
  }
  for (const templateField of request.cardTemplate.fields) {
    if (!fieldNames.has(templateField)) {
      throw new Error("KANBAN_CARD_TEMPLATE_FIELD_UNKNOWN");
    }
  }
}

function formatCellValue(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value);
}

export function renderKanban(request: KanbanRenderRequest): RenderedKanban {
  const statusFieldDescriptor = request.registry.fieldDescriptors.find(
    (field) => field.type === "status",
  );
  if (!statusFieldDescriptor) {
    throw new Error("KANBAN_STATUS_FIELD_MISSING");
  }

  validateCardTemplate(request);

  const columns = request.columns.map((column) => {
    const cards = request.rows
      .filter((row) => formatCellValue(row[statusFieldDescriptor.name]) === column.statusValue)
      .map((row, idx) => ({
        id: `${column.name}-${idx}`,
        fields: request.cardTemplate.fields.map((fieldName) => {
          const fieldDescriptor = request.registry.fieldDescriptors.find((f) => f.name === fieldName);
          return {
            name: fieldName,
            label: fieldDescriptor?.label ?? fieldName,
            value: formatCellValue(row[fieldName]),
          };
        }),
      }));

    return {
      name: column.name,
      label: column.label,
      statusValue: column.statusValue,
      cards: Object.freeze(cards),
    };
  });

  return {
    columns: Object.freeze(columns),
    server: Object.freeze({ applied: true as const }),
  };
}
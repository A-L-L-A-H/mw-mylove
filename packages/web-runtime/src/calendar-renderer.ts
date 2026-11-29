export interface CalendarFieldDescriptor {
  readonly name: string;
  readonly label: string;
  readonly type: "date" | "text" | "number" | "status";
}

export interface CalendarEventDescriptor {
  readonly titleField: string;
  readonly dateField: string;
}

export interface CalendarRegistry {
  readonly fieldDescriptors: readonly CalendarFieldDescriptor[];
}

export interface CalendarRenderRequest {
  readonly events: readonly CalendarEventDescriptor[];
  readonly registry: CalendarRegistry;
  readonly rows: readonly Record<string, string | number | boolean | null | undefined>[];
}

export interface RenderedCalendarEvent {
  readonly id: string;
  readonly title: string;
  readonly date: string;
}

export interface RenderedCalendar {
  readonly events: readonly RenderedCalendarEvent[];
  readonly server: {
    readonly applied: true;
  };
}

function validateDateField(request: CalendarRenderRequest): string {
  const dateFieldDescriptor = request.registry.fieldDescriptors.find(
    (field) => field.type === "date",
  );
  if (!dateFieldDescriptor) {
    throw new Error("CALENDAR_DATE_FIELD_MISSING");
  }
  return dateFieldDescriptor.name;
}

function formatCellValue(value: string | number | boolean | null | undefined): string {
  if (value === null || value === undefined) {
    return "";
  }
  return String(value);
}

export function renderCalendar(request: CalendarRenderRequest): RenderedCalendar {
  const dateFieldName = validateDateField(request);

  const events = request.events.map((event, idx) => {
    const row = request.rows[idx];
    if (!row) {
      throw new Error("CALENDAR_ROW_MISSING");
    }
    const title = formatCellValue(row[event.titleField]);
    const date = formatCellValue(row[event.dateField]);
    if (!date) {
      throw new Error("CALENDAR_EVENT_DATE_EMPTY");
    }
    return {
      id: `evt-${idx}`,
      title,
      date,
    };
  });

  return {
    events: Object.freeze(events),
    server: Object.freeze({ applied: true as const }),
  };
}
import type { ViewDescriptor } from "../../views/src/view-descriptor-parser.ts";

export interface CalendarFieldMeta {
  readonly type?: string;
  readonly string?: string;
}

export interface CalendarRenderInput {
  readonly descriptor: ViewDescriptor;
  readonly fieldsMeta: Readonly<Record<string, CalendarFieldMeta>>;
  readonly records: readonly Readonly<Record<string, unknown>>[];
}

export interface CalendarEvent {
  readonly start: string;
  readonly stop?: string;
  readonly record: Readonly<Record<string, unknown>>;
}

export interface RenderedCalendarView {
  readonly model: string;
  readonly dateStartField: string;
  readonly dateStopField?: string;
  readonly events: readonly CalendarEvent[];
}

function toCalendarEvent(
  record: Readonly<Record<string, unknown>>,
  dateStartField: string,
  dateStopField: string | undefined,
): CalendarEvent | null {
  const startVal = record[dateStartField];
  if (typeof startVal !== "string" || startVal.length === 0) {
    return null;
  }
  const stopVal = dateStopField ? record[dateStopField] : undefined;
  return {
    start: startVal,
    stop: typeof stopVal === "string" ? stopVal : undefined,
    record,
  };
}

export function renderCalendarView(
  input: CalendarRenderInput,
): RenderedCalendarView {
  const dateStartField = input.descriptor.root.attrs.date_start;
  if (!dateStartField) {
    throw new Error(
      "CALENDAR_DATE_FIELD_REQUIRED: date_start attribute is required",
    );
  }

  const startMeta = input.fieldsMeta[dateStartField];
  if (
    !startMeta ||
    (startMeta.type !== "date" && startMeta.type !== "datetime")
  ) {
    throw new Error(
      `CALENDAR_DATE_FIELD_INVALID: '${dateStartField}' is missing or not a date/datetime field`,
    );
  }

  const dateStopField = input.descriptor.root.attrs.date_stop;
  const events: CalendarEvent[] = [];

  for (const record of input.records) {
    const event = toCalendarEvent(record, dateStartField, dateStopField);
    if (event) {
      events.push(event);
    }
  }

  return {
    model: input.descriptor.model ?? "",
    dateStartField,
    dateStopField,
    events,
  };
}

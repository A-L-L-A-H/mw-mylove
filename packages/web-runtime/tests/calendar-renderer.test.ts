import { describe, expect, test } from "bun:test";
import {
  renderCalendar,
  type CalendarEventDescriptor,
  type CalendarFieldDescriptor,
  type CalendarRegistry,
} from "../src/calendar-renderer.ts";

const fieldDescriptors: readonly CalendarFieldDescriptor[] = Object.freeze([
  { name: "title", label: "Title", type: "text" },
  { name: "event_date", label: "Event Date", type: "date" },
  { name: "amount", label: "Amount", type: "number" },
]);

const registry: CalendarRegistry = Object.freeze({ fieldDescriptors });

const events: readonly CalendarEventDescriptor[] = Object.freeze([
  { titleField: "title", dateField: "event_date" },
  { titleField: "title", dateField: "event_date" },
]);

const rows: readonly Record<string, string | number | boolean | null | undefined>[] = Object.freeze([
  { title: "Meeting A", event_date: "2026-01-15", amount: 100 },
  { title: "Meeting B", event_date: "2026-02-20", amount: 200 },
]);

describe("calendar renderer (W107)", () => {
  test("W5.6 calendar reads date field from metadata", () => {
    const rendered = renderCalendar({ events, registry, rows });

    expect(rendered.events).toHaveLength(2);
    expect(rendered.events[0]).toEqual({ id: "evt-0", title: "Meeting A", date: "2026-01-15" });
    expect(rendered.events[1]).toEqual({ id: "evt-1", title: "Meeting B", date: "2026-02-20" });
    expect(rendered.server).toEqual({ applied: true });
  });

  test("W5.6 missing date field fails render contract", () => {
    expect(() =>
      renderCalendar({
        events,
        registry: { fieldDescriptors: [{ name: "title", label: "Title", type: "text" }] },
        rows,
      }),
    ).toThrow(/CALENDAR_DATE_FIELD_MISSING/);
  });

  test("W5.6 empty event date fails render contract", () => {
    expect(() =>
      renderCalendar({
        events,
        registry,
        rows: [{ title: "No Date", event_date: null, amount: 0 }],
      }),
    ).toThrow(/CALENDAR_EVENT_DATE_EMPTY/);
  });
});
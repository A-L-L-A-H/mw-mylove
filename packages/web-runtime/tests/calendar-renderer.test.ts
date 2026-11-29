import { describe, expect, test } from "bun:test";
import type { ViewDescriptor } from "../../views/src/view-descriptor-parser.ts";
import { renderCalendarView } from "../src/calendar-renderer.ts";

const validDescriptor: ViewDescriptor = {
  viewType: "calendar",
  model: "calendar.event",
  root: {
    tag: "calendar",
    attrs: { date_start: "start_at", date_stop: "stop_at" },
    children: [{ tag: "field", attrs: { name: "name" }, children: [] }],
  },
};

describe("W5.6 calendar renderer", () => {
  test("calendar reads date field from metadata", () => {
    const rendered = renderCalendarView({
      descriptor: validDescriptor,
      fieldsMeta: {
        start_at: { type: "datetime", string: "Start" },
        stop_at: { type: "datetime", string: "Stop" },
      },
      records: [
        {
          id: 1,
          name: "Standup",
          start_at: "2026-11-30T09:00:00Z",
          stop_at: "2026-11-30T09:15:00Z",
        },
      ],
    });

    expect(rendered.dateStartField).toBe("start_at");
    expect(rendered.events.length).toBe(1);
    expect(rendered.events[0]?.start).toBe("2026-11-30T09:00:00Z");
  });

  test("missing date field fails render contract", () => {
    const noAttrDescriptor: ViewDescriptor = {
      viewType: "calendar",
      model: "calendar.event",
      root: { tag: "calendar", attrs: {}, children: [] },
    };

    expect(() =>
      renderCalendarView({
        descriptor: noAttrDescriptor,
        fieldsMeta: {},
        records: [],
      }),
    ).toThrow("CALENDAR_DATE_FIELD_REQUIRED");

    expect(() =>
      renderCalendarView({
        descriptor: validDescriptor,
        fieldsMeta: { start_at: { type: "char" } },
        records: [],
      }),
    ).toThrow("CALENDAR_DATE_FIELD_INVALID");
  });
});

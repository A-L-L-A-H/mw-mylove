import { describe, expect, it } from "bun:test";
import {
  pairAttendance,
  workingHoursPerDay,
  type AttendanceEvent,
  type ResourceCalendar,
} from "../src/hr-resource-calendar";

const calendar: ResourceCalendar = {
  kind: "resource.calendar",
  id: "CAL-1",
  workingHours: [
    { start: "08:00", end: "12:00" },
    { start: "13:00", end: "17:00" },
  ],
};

const events: readonly AttendanceEvent[] = [
  { employeeId: "EMP-1", at: "08:15", direction: "in" },
  { employeeId: "EMP-2", at: "08:30", direction: "in" },
  { employeeId: "EMP-1", at: "12:00", direction: "out" },
  { employeeId: "EMP-2", at: "17:00", direction: "out" },
];

describe("HR resource calendar", () => {
  it("calendar working hours computed", () => {
    expect(workingHoursPerDay(calendar)).toBe(8);
    expect(
      workingHoursPerDay({
        ...calendar,
        workingHours: [{ start: "09:00", end: "17:30" }],
      }),
    ).toBe(8.5);
  });

  it("attendance pairs check in and check out", () => {
    const pairs = pairAttendance(events);

    expect(pairs).toHaveLength(2);
    expect(pairs[0]).toEqual({
      kind: "attendance.pair",
      employeeId: "EMP-1",
      checkIn: "08:15",
      checkOut: "12:00",
      hours: 3.75,
    });
    expect(pairs[1]!.hours).toBe(8.5);
  });

  it("rejects invalid times and span order", () => {
    expect(() =>
      workingHoursPerDay({
        ...calendar,
        workingHours: [{ start: "25:00", end: "26:00" }],
      }),
    ).toThrow("CALENDAR_TIME_INVALID");

    expect(() =>
      workingHoursPerDay({
        ...calendar,
        workingHours: [{ start: "17:00", end: "08:00" }],
      }),
    ).toThrow("CALENDAR_SPAN_INVALID");
  });

  it("rejects orphan, double and unpaired attendance", () => {
    expect(() =>
      pairAttendance([
        { employeeId: "EMP-1", at: "08:00", direction: "out" },
      ]),
    ).toThrow("ATTENDANCE_ORPHAN_OUT");

    expect(() =>
      pairAttendance([
        { employeeId: "EMP-1", at: "08:00", direction: "in" },
        { employeeId: "EMP-1", at: "09:00", direction: "in" },
      ]),
    ).toThrow("ATTENDANCE_DOUBLE_IN");

    expect(() =>
      pairAttendance([
        { employeeId: "EMP-1", at: "08:00", direction: "in" },
      ]),
    ).toThrow("ATTENDANCE_UNPAIRED_IN");

    expect(() =>
      pairAttendance([
        { employeeId: "EMP-1", at: "17:00", direction: "in" },
        { employeeId: "EMP-1", at: "08:00", direction: "out" },
      ]),
    ).toThrow("ATTENDANCE_TIME_REVERSED");
  });
});

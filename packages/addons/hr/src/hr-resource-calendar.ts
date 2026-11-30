export interface WorkingHours {
  readonly start: string;
  readonly end: string;
}

export interface ResourceCalendar {
  readonly kind: "resource.calendar";
  readonly id: string;
  readonly workingHours: readonly WorkingHours[];
}

export interface AttendanceEvent {
  readonly employeeId: string;
  readonly at: string;
  readonly direction: "in" | "out";
}

export interface AttendancePair {
  readonly kind: "attendance.pair";
  readonly employeeId: string;
  readonly checkIn: string;
  readonly checkOut: string;
  readonly hours: number;
}

function parseMinutes(value: string): number {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (match === null) {
    throw new Error(`CALENDAR_TIME_INVALID: '${value}'`);
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

export function workingHoursPerDay(calendar: ResourceCalendar): number {
  let totalMinutes = 0;
  for (const span of calendar.workingHours) {
    const start = parseMinutes(span.start);
    const end = parseMinutes(span.end);
    if (end <= start) {
      throw new Error(
        `CALENDAR_SPAN_INVALID: '${span.start}' -> '${span.end}'`,
      );
    }
    totalMinutes += end - start;
  }
  return totalMinutes / 60;
}

/** Pairs each check-in with the next check-out for that employee. */
export function pairAttendance(
  events: readonly AttendanceEvent[],
): readonly AttendancePair[] {
  const open = new Map<string, string>();
  const pairs: AttendancePair[] = [];

  for (const event of events) {
    const checkIn = open.get(event.employeeId);
    if (event.direction === "in") {
      if (checkIn !== undefined) {
        throw new Error(
          `ATTENDANCE_DOUBLE_IN: '${event.employeeId}' already checked in ` +
            `at '${checkIn}'`,
        );
      }
      parseMinutes(event.at);
      open.set(event.employeeId, event.at);
      continue;
    }
    if (checkIn === undefined) {
      throw new Error(
        `ATTENDANCE_ORPHAN_OUT: '${event.employeeId}' has no check-in`,
      );
    }
    const start = parseMinutes(checkIn);
    const end = parseMinutes(event.at);
    if (end < start) {
      throw new Error(
        `ATTENDANCE_TIME_REVERSED: '${event.employeeId}' out '${event.at}' ` +
          `before in '${checkIn}'`,
      );
    }
    pairs.push({
      kind: "attendance.pair",
      employeeId: event.employeeId,
      checkIn,
      checkOut: event.at,
      hours: (end - start) / 60,
    });
    open.delete(event.employeeId);
  }

  if (open.size > 0) {
    const [employeeId, at] = open.entries().next().value ?? [];
    throw new Error(
      `ATTENDANCE_UNPAIRED_IN: '${String(employeeId)}' checked in at ` +
        `'${String(at)}' with no check-out`,
    );
  }
  return pairs;
}

import { describe, expect, it } from "bun:test";
import {
  buildInvoiceLine,
  recordTimesheet,
  type AnalyticAccount,
  type TimesheetEntry,
} from "../src/timesheet";

const accounts: readonly AnalyticAccount[] = [
  { id: "ANA-1", code: "PROJECT-COST" },
];

const entry: TimesheetEntry = {
  id: "TS-1",
  taskId: "TASK-1",
  analyticAccountId: "ANA-1",
  hours: 2.5,
  billable: true,
};

describe("timesheet", () => {
  it("timesheet entry links analytic account", () => {
    const record = recordTimesheet(accounts, entry);

    expect(record.kind).toBe("timesheet.entry");
    expect(record.analyticAccountId).toBe("ANA-1");
    expect(record.taskId).toBe("TASK-1");
  });

  it("billable flag drives invoice line", () => {
    const billable = recordTimesheet(accounts, entry);

    const line = buildInvoiceLine(billable);
    expect(line).not.toBeNull();
    expect(line!.kind).toBe("invoice.line");
    expect(line!.sourceId).toBe("TS-1");
    expect(line!.analyticAccountId).toBe("ANA-1");
    expect(line!.quantity).toBe(2.5);

    const nonBillable = recordTimesheet(accounts, {
      ...entry,
      id: "TS-2",
      billable: false,
    });
    expect(buildInvoiceLine(nonBillable)).toBeNull();
  });

  it("rejects unknown analytic account and invalid hours", () => {
    expect(() =>
      recordTimesheet(accounts, {
        ...entry,
        analyticAccountId: "ANA-GHOST",
      }),
    ).toThrow("TIMESHEET_ANALYTIC_UNKNOWN");

    expect(() => recordTimesheet(accounts, { ...entry, hours: 0 })).toThrow(
      "TIMESHEET_HOURS_INVALID",
    );
  });
});

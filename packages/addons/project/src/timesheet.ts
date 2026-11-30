export interface AnalyticAccount {
  readonly id: string;
  readonly code: string;
}

export interface TimesheetEntry {
  readonly id: string;
  readonly taskId: string;
  readonly analyticAccountId: string;
  readonly hours: number;
  readonly billable: boolean;
}

export interface TimesheetRecord extends TimesheetEntry {
  readonly kind: "timesheet.entry";
}

export interface InvoiceLine {
  readonly kind: "invoice.line";
  readonly sourceId: string;
  readonly analyticAccountId: string;
  readonly quantity: number;
}

export function recordTimesheet(
  accounts: readonly AnalyticAccount[],
  entry: TimesheetEntry,
): TimesheetRecord {
  if (!accounts.some((account) => account.id === entry.analyticAccountId)) {
    throw new Error(
      `TIMESHEET_ANALYTIC_UNKNOWN: '${entry.analyticAccountId}'`,
    );
  }
  if (!Number.isFinite(entry.hours) || entry.hours <= 0) {
    throw new Error(
      `TIMESHEET_HOURS_INVALID: '${entry.id}' hours ${String(entry.hours)}`,
    );
  }
  return { kind: "timesheet.entry", ...entry };
}

/** Only billable entries produce invoice lines; analytic account carries over. */
export function buildInvoiceLine(entry: TimesheetRecord): InvoiceLine | null {
  if (!entry.billable) {
    return null;
  }
  return {
    kind: "invoice.line",
    sourceId: entry.id,
    analyticAccountId: entry.analyticAccountId,
    quantity: entry.hours,
  };
}

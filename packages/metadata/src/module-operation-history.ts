export class HistoryError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "HistoryError";
  }
}

export type OperationKind = "install" | "upgrade" | "uninstall";

export interface PhaseTiming {
  readonly phase: string;
  readonly startedAt: number;
  readonly endedAt: number;
}

export interface OperationRecord {
  readonly moduleName: string;
  readonly kind: OperationKind;
  readonly phaseTimings: PhaseTiming[];
  readonly warnings: string[];
}

export class ModuleOperationHistory {
  private readonly rows: OperationRecord[] = [];
  private current: {
    moduleName: string;
    kind: OperationKind;
    phaseTimings: PhaseTiming[];
    warnings: string[];
    openPhase?: { phase: string; startedAt: number };
  } | null = null;

  begin(moduleName: string, kind: OperationKind, atMs: number): void {
    if (this.current) {
      throw new HistoryError(
        "OPERATION_OPEN",
        `OPERATION_OPEN: operation already in progress for ${this.current.moduleName}`,
      );
    }
    if (atMs < 0) {
      throw new HistoryError(
        "TIMESTAMP_INVALID",
        `TIMESTAMP_INVALID: timestamp must be non-negative: ${atMs}`,
      );
    }
    this.current = { moduleName, kind, phaseTimings: [], warnings: [] };
  }

  startPhase(phase: string, atMs: number): void {
    if (!this.current) {
      throw new HistoryError(
        "NO_OPERATION",
        "NO_OPERATION: no operation in progress",
      );
    }
    if (this.current.openPhase) {
      throw new HistoryError(
        "PHASE_OPEN",
        `PHASE_OPEN: phase ${this.current.openPhase.phase} not ended`,
      );
    }
    this.current.openPhase = { phase, startedAt: atMs };
  }

  endPhase(atMs: number): void {
    if (!this.current?.openPhase) {
      throw new HistoryError(
        "NO_OPEN_PHASE",
        "NO_OPEN_PHASE: no phase in progress",
      );
    }
    const { phase, startedAt } = this.current.openPhase;
    if (atMs < startedAt) {
      throw new HistoryError(
        "TIMESTAMP_INVALID",
        `TIMESTAMP_INVALID: phase end before start: ${atMs} < ${startedAt}`,
      );
    }
    this.current.phaseTimings.push({ phase, startedAt, endedAt: atMs });
    this.current.openPhase = undefined;
  }

  warn(message: string): void {
    if (!this.current) {
      throw new HistoryError(
        "NO_OPERATION",
        "NO_OPERATION: no operation in progress",
      );
    }
    if (!message) {
      throw new HistoryError(
        "WARNING_EMPTY",
        "WARNING_EMPTY: warning message must be non-empty",
      );
    }
    this.current.warnings.push(message);
  }

  commit(): OperationRecord {
    if (!this.current) {
      throw new HistoryError(
        "NO_OPERATION",
        "NO_OPERATION: no operation in progress",
      );
    }
    if (this.current.openPhase) {
      throw new HistoryError(
        "PHASE_OPEN",
        `PHASE_OPEN: phase ${this.current.openPhase.phase} not ended`,
      );
    }
    const record: OperationRecord = {
      moduleName: this.current.moduleName,
      kind: this.current.kind,
      phaseTimings: this.current.phaseTimings,
      warnings: this.current.warnings,
    };
    this.rows.push(record);
    this.current = null;
    return record;
  }

  forModule(moduleName: string): OperationRecord[] {
    return this.rows.filter((r) => r.moduleName === moduleName);
  }
}

import type { InstallPhase } from "./install-pipeline.ts";

export interface InstallCommandLedgerEntry {
  readonly operationId: string;
  readonly moduleId: string;
  readonly phase: InstallPhase;
  readonly checkpoint: InstallPhase | null;
  readonly status:
    "pending" | "running" | "completed" | "failed" | "rolled_back";
  readonly startedAt: number;
  readonly completedAt: number | null;
  readonly error: string | null;
  readonly metadata: Readonly<Record<string, unknown>>;
}

export interface InstallCommandLedger {
  readonly entries: readonly InstallCommandLedgerEntry[];
  write(
    entry: Omit<InstallCommandLedgerEntry, "operationId">,
  ): InstallCommandLedgerEntry;
  read(operationId: string): InstallCommandLedgerEntry | undefined;
  getCheckpoint(moduleId: string): InstallPhase | null;
  getLatestOperation(moduleId: string): InstallCommandLedgerEntry | undefined;
  resumeFromCheckpoint(
    moduleId: string,
  ): Omit<InstallCommandLedgerEntry, "operationId"> | null;
}

export function createInstallCommandLedger(): InstallCommandLedger {
  const entries: InstallCommandLedgerEntry[] = [];
  let sequence = 0;

  return {
    get entries() {
      return [...entries];
    },

    write(entry) {
      const operationId = `install:${entry.moduleId}:${Date.now()}:${sequence++}`;
      const fullEntry: InstallCommandLedgerEntry = {
        operationId,
        ...entry,
      };
      entries.push(fullEntry);
      return fullEntry;
    },

    read(operationId) {
      return entries.find((e) => e.operationId === operationId);
    },

    getCheckpoint(moduleId) {
      const moduleEntries = entries.filter((e) => e.moduleId === moduleId);
      const withCheckpoint = moduleEntries
        .filter(
          (e) =>
            e.checkpoint &&
            (e.status === "completed" || e.status === "running"),
        )
        .sort((a, b) => b.startedAt - a.startedAt);
      return withCheckpoint[0]?.checkpoint ?? null;
    },

    getLatestOperation(moduleId) {
      const moduleEntries = entries.filter((e) => e.moduleId === moduleId);
      return moduleEntries.sort((a, b) => b.startedAt - a.startedAt)[0];
    },

    resumeFromCheckpoint(moduleId) {
      const latest = this.getLatestOperation(moduleId);
      if (!latest || latest.status !== "failed") return null;

      const moduleEntries = entries.filter((e) => e.moduleId === moduleId);
      const completedPhases = moduleEntries
        .filter((e) => e.status === "completed")
        .map((e) => e.phase)
        .sort((a, b) => INSTALL_PHASES.indexOf(a) - INSTALL_PHASES.indexOf(b));

      let expectedIndex = 0;
      for (const phase of completedPhases) {
        if (INSTALL_PHASES[expectedIndex] === phase) {
          expectedIndex++;
        } else {
          break;
        }
      }

      const failedIndex = INSTALL_PHASES.indexOf(latest.phase);
      const checkpoint = latest.checkpoint ?? latest.phase;

      const resumePhase =
        failedIndex === expectedIndex
          ? latest.phase
          : (INSTALL_PHASES[failedIndex + 1] ?? "commit");

      return {
        moduleId,
        phase: resumePhase,
        checkpoint,
        status: "pending" as const,
        startedAt: Date.now(),
        completedAt: null,
        error: null,
        metadata: { resumed: true, originalOperationId: latest.operationId },
      };
    },
  };
}

const INSTALL_PHASES = [
  "preflight",
  "schema",
  "data",
  "commit",
  "external",
] as const;

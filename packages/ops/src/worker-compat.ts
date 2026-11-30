export type WorkerCompatErrorCode =
  "INVALID_PIN" | "INCOMPATIBLE_SCHEMA" | "JOB_NOT_PAUSABLE";

export class WorkerCompatError extends Error {
  readonly code: WorkerCompatErrorCode;

  constructor(code: WorkerCompatErrorCode, message: string) {
    super(message);
    this.name = "WorkerCompatError";
    this.code = code;
  }
}

export interface WorkerPin {
  readonly workerId: string;
  readonly pinnedGeneration: number;
  readonly supportedSchemaVersions: readonly number[];
  readonly pinnedAt: number;
}

export interface RegistrySnapshot {
  readonly generation: number;
  readonly schemaVersion: number;
  readonly entries: ReadonlyMap<string, string>;
}

export interface WorkerJob {
  readonly id: string;
  readonly workerId: string;
  readonly generation: number;
  readonly status: "queued" | "running" | "completed" | "paused" | "failed";
}

export function pinWorkerGeneration(
  workerId: string,
  generation: number,
  supportedSchemaVersions: readonly number[],
): WorkerPin {
  if (!workerId.trim()) {
    throw new WorkerCompatError("INVALID_PIN", "Worker ID is required");
  }
  if (!Number.isInteger(generation) || generation < 1) {
    throw new WorkerCompatError(
      "INVALID_PIN",
      "Pinned generation must be a positive integer",
    );
  }
  if (supportedSchemaVersions.length === 0) {
    throw new WorkerCompatError(
      "INVALID_PIN",
      "Worker must support at least one schema version",
    );
  }

  return {
    workerId,
    pinnedGeneration: generation,
    supportedSchemaVersions: [...supportedSchemaVersions],
    pinnedAt: Date.now(),
  };
}

export function resolveGenerationForWorker(
  pin: WorkerPin,
  registry: RegistrySnapshot,
): { canServe: boolean; generation: number; reason?: string } {
  if (!pin.supportedSchemaVersions.includes(registry.schemaVersion)) {
    return {
      canServe: false,
      generation: pin.pinnedGeneration,
      reason: `Worker ${pin.workerId} does not support schema version ${String(
        registry.schemaVersion,
      )}`,
    };
  }

  return {
    canServe: true,
    generation: Math.max(pin.pinnedGeneration, registry.generation),
  };
}

export function pauseIncompatibleJobs(
  jobs: readonly WorkerJob[],
  pin: WorkerPin,
  registry: RegistrySnapshot,
): readonly WorkerJob[] {
  if (!pin.supportedSchemaVersions.includes(registry.schemaVersion)) {
    return jobs.map((job) =>
      job.workerId === pin.workerId &&
      (job.status === "queued" || job.status === "running")
        ? { ...job, status: "paused" as const }
        : job,
    );
  }

  return jobs.map((job) => ({ ...job }));
}

export function assertNoIncompatibleJobs(
  jobs: readonly WorkerJob[],
  pin: WorkerPin,
  registry: RegistrySnapshot,
): void {
  if (!pin.supportedSchemaVersions.includes(registry.schemaVersion)) {
    const active = jobs.filter(
      (job) =>
        job.workerId === pin.workerId &&
        (job.status === "queued" || job.status === "running"),
    );
    if (active.length > 0) {
      throw new WorkerCompatError(
        "INCOMPATIBLE_SCHEMA",
        `${String(active.length)} active job(s) on worker ${pin.workerId} use incompatible schema`,
      );
    }
  }
}

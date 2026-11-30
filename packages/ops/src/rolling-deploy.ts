export type RollingDeployErrorCode =
  | "INVALID_GENERATION"
  | "SCHEMA_INCOMPATIBLE"
  | "VALIDATION_FAILED"
  | "ROLLOUT_BLOCKED";

export class RollingDeployError extends Error {
  readonly code: RollingDeployErrorCode;

  constructor(code: RollingDeployErrorCode, message: string) {
    super(message);
    this.name = "RollingDeployError";
    this.code = code;
  }
}

export interface RegistryGeneration {
  readonly generation: number;
  readonly schemaVersion: number;
  readonly entries: ReadonlyMap<string, string>;
  readonly validated: boolean;
  readonly smokePassed: boolean;
  readonly createdAt: number;
}

export interface WorkerCompatibility {
  readonly workerId: string;
  readonly supportedSchemaVersions: readonly number[];
}

export interface RolloutState {
  readonly activeGeneration: number;
  readonly candidateGeneration: number | null;
  readonly status: "stable" | "validating" | "rolling" | "rolled-back";
  readonly reason?: string;
}

export function createRegistryGeneration(
  generation: number,
  schemaVersion: number,
  entries: ReadonlyMap<string, string>,
): RegistryGeneration {
  if (!Number.isInteger(generation) || generation < 1) {
    throw new RollingDeployError(
      "INVALID_GENERATION",
      "Generation must be a positive integer",
    );
  }
  if (!Number.isInteger(schemaVersion) || schemaVersion < 1) {
    throw new RollingDeployError(
      "INVALID_GENERATION",
      "Schema version must be a positive integer",
    );
  }

  return {
    generation,
    schemaVersion,
    entries: new Map(entries),
    validated: false,
    smokePassed: false,
    createdAt: Date.now(),
  };
}

export function validateGeneration(
  current: RegistryGeneration,
  candidate: RegistryGeneration,
  workers: readonly WorkerCompatibility[],
): { validated: boolean; smokePassed: boolean; blockedReason?: string } {
  if (candidate.generation <= current.generation) {
    return {
      validated: false,
      smokePassed: false,
      blockedReason:
        "Candidate generation must be newer than active generation",
    };
  }

  const incompatibleWorkers = workers.filter(
    (w) => !w.supportedSchemaVersions.includes(candidate.schemaVersion),
  );
  if (incompatibleWorkers.length > 0) {
    return {
      validated: false,
      smokePassed: false,
      blockedReason: `Incompatible workers: ${incompatibleWorkers
        .map((w) => w.workerId)
        .join(", ")}`,
    };
  }

  return { validated: true, smokePassed: true };
}

export function startRollout(
  current: RegistryGeneration,
  candidate: RegistryGeneration,
  workers: readonly WorkerCompatibility[],
): RolloutState {
  const validation = validateGeneration(current, candidate, workers);

  if (!validation.validated) {
    throw new RollingDeployError(
      "SCHEMA_INCOMPATIBLE",
      validation.blockedReason ?? "Validation failed",
    );
  }

  // Old registry remains active until candidate is fully validated
  return {
    activeGeneration: current.generation,
    candidateGeneration: candidate.generation,
    status: "validating",
  };
}

export function completeRollout(state: RolloutState): RolloutState {
  if (state.candidateGeneration === null) {
    throw new RollingDeployError(
      "ROLLOUT_BLOCKED",
      "No candidate generation to promote",
    );
  }
  if (state.status !== "validating") {
    throw new RollingDeployError(
      "ROLLOUT_BLOCKED",
      `Cannot complete rollout from status ${state.status}`,
    );
  }

  return {
    activeGeneration: state.candidateGeneration,
    candidateGeneration: null,
    status: "stable",
  };
}

export function rollbackRollout(
  state: RolloutState,
  reason: string,
): RolloutState {
  return {
    activeGeneration: state.activeGeneration,
    candidateGeneration: null,
    status: "rolled-back",
    reason,
  };
}

export function resolveActiveGeneration(state: RolloutState): number {
  return state.activeGeneration;
}

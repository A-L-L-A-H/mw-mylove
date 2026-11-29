export class InstallPipelineError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "InstallPipelineError";
  }
}

export const INSTALL_PHASES = [
  "preflight",
  "schema",
  "data",
  "commit",
  "external",
] as const;

export type InstallPhase = (typeof INSTALL_PHASES)[number];

export interface InstallStep {
  readonly phase: InstallPhase;
  readonly run: () => void;
  readonly external?: boolean;
}

export interface InstallResult {
  readonly executed: readonly InstallPhase[];
  readonly committedAt: number;
}

export function planInstallOrder(
  steps: readonly InstallStep[],
): InstallPhase[] {
  const rank = new Map<InstallPhase, number>(
    INSTALL_PHASES.map((phase, index) => [phase, index]),
  );
  return [...steps]
    .sort(
      (left, right) =>
        (rank.get(left.phase) ?? -1) - (rank.get(right.phase) ?? -1),
    )
    .map((step) => step.phase);
}

export class InstallPipeline {
  run(steps: readonly InstallStep[]): InstallResult {
    const ordered = [...steps].sort(
      (left, right) =>
        INSTALL_PHASES.indexOf(left.phase) -
        INSTALL_PHASES.indexOf(right.phase),
    );
    const executed: InstallPhase[] = [];
    let committed = false;
    for (const step of ordered) {
      if (step.external && !committed) {
        throw new InstallPipelineError(
          "EXTERNAL_SIDE_EFFECT_BEFORE_COMMIT",
          `EXTERNAL_SIDE_EFFECT_BEFORE_COMMIT: ${step.phase} step ran before commit`,
        );
      }
      step.run();
      executed.push(step.phase);
      if (step.phase === "commit") {
        committed = true;
      }
    }
    if (!committed) {
      throw new InstallPipelineError(
        "COMMIT_PHASE_REQUIRED",
        "COMMIT_PHASE_REQUIRED: no commit step",
      );
    }
    return { executed, committedAt: INSTALL_PHASES.indexOf("commit") };
  }
}

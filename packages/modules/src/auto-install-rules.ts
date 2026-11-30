export class AutoInstallError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "AutoInstallError";
  }
}

export type AutoInstallRule = boolean | readonly string[];

export interface CandidateModule {
  readonly name: string;
  readonly autoInstall: AutoInstallRule;
  readonly depends: readonly string[];
  readonly installedDependencies: readonly string[];
}

export class AutoInstallEvaluator {
  constructor(private readonly autoInstallEnabled: boolean) {}

  /**
   * auto_install=true: install when every dependency is already installed.
   * auto_install=[deps]: install when the listed subset is installed
   * (regardless of other dependencies).
   */
  shouldInstall(candidate: CandidateModule): boolean {
    if (!this.autoInstallEnabled || candidate.autoInstall === false) {
      return false;
    }
    if (candidate.autoInstall === true) {
      return candidate.depends.every((dep) =>
        candidate.installedDependencies.includes(dep),
      );
    }
    if (candidate.autoInstall.length === 0) {
      throw new AutoInstallError(
        "SUBSET_EMPTY",
        `SUBSET_EMPTY: auto_install array must not be empty for ${candidate.name}`,
      );
    }
    return candidate.autoInstall.every((dep) =>
      candidate.installedDependencies.includes(dep),
    );
  }

  plan(candidates: CandidateModule[]): string[] {
    const installed = new Set<string>();
    const plan: string[] = [];
    for (const candidate of candidates) {
      if (this.shouldInstall(candidate) || installed.has(candidate.name)) {
        installed.add(candidate.name);
        plan.push(candidate.name);
      }
    }
    return plan;
  }
}

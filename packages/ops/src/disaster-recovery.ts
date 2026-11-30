export interface RecoveryPointObjective {
  readonly backupIntervalMs: number;
  readonly lastBackupAt: number;
  readonly now: number;
  readonly rpoMs: number;
  readonly withinObjective: boolean;
}

export function measureRecoveryPointObjective(
  backupIntervalMs: number,
  lastBackupAt: number,
  now: number,
): RecoveryPointObjective {
  const rpoMs = Math.max(0, now - lastBackupAt);
  return {
    backupIntervalMs,
    lastBackupAt,
    now,
    rpoMs,
    withinObjective: rpoMs <= backupIntervalMs,
  };
}

export interface RecoveryTimeObjective {
  readonly rtoMs: number;
  readonly budgetMs: number;
  readonly met: boolean;
}

export function measureRecoveryTimeObjective(
  restoreDurationMs: number,
  budgetMs: number,
): RecoveryTimeObjective {
  return {
    rtoMs: restoreDurationMs,
    budgetMs,
    met: restoreDurationMs <= budgetMs,
  };
}

export interface RecoveryMetrics {
  readonly rpo: RecoveryPointObjective;
  readonly rto: RecoveryTimeObjective;
  readonly ready: boolean;
}

export function evaluateRecoveryReadiness(
  rpo: RecoveryPointObjective,
  rto: RecoveryTimeObjective,
): RecoveryMetrics {
  return {
    rpo,
    rto,
    ready: rpo.withinObjective && rto.met,
  };
}

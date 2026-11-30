export class ConcurrencyError extends Error {
  readonly code: string;
  readonly expectedVersion: number;
  readonly actualVersion: number;

  constructor(expectedVersion: number, actualVersion: number) {
    super(
      `CONCURRENCY_CONFLICT: expected version ${expectedVersion}, actual version ${actualVersion}`,
    );
    this.name = "ConcurrencyError";
    this.code = "CONCURRENCY_CONFLICT";
    this.expectedVersion = expectedVersion;
    this.actualVersion = actualVersion;
  }
}

export function nextVersion(current: number): number {
  return current + 1;
}

export function assertVersionMatch(
  expectedVersion: number | null | undefined,
  actualVersion: number | null | undefined,
): number {
  if (expectedVersion === undefined || expectedVersion === null) {
    return nextVersion(actualVersion ?? 0);
  }

  if (actualVersion === undefined || actualVersion === null) {
    actualVersion = 0;
  }

  if (expectedVersion !== actualVersion) {
    throw new ConcurrencyError(expectedVersion, actualVersion);
  }

  return nextVersion(actualVersion);
}

export function applyOptimisticVersion<T extends Record<string, unknown>>(
  record: T,
  versionField: string = "__version",
  expectedVersion?: number,
): T {
  const actualVersion = record[versionField] as number | undefined;
  const newVersion = assertVersionMatch(expectedVersion, actualVersion);
  return { ...record, [versionField]: newVersion };
}

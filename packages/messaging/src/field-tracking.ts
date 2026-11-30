export interface FieldChange {
  readonly field: string;
  readonly before: unknown;
  readonly after: unknown;
}

export function diffTrackedFields(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  trackedFields: readonly string[],
): readonly FieldChange[] {
  const changes: FieldChange[] = [];
  for (const field of trackedFields) {
    const prev = before[field];
    const next = after[field];
    if (!Object.is(prev, next)) {
      changes.push({ field, before: prev, after: next });
    }
  }
  return changes;
}

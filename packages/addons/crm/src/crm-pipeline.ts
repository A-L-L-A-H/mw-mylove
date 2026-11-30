export interface PipelineStage {
  readonly id: string;
  readonly name: string;
  readonly sequence: number;
}

export interface TeamAssignmentRule {
  readonly region: string;
  readonly teamId: string;
}

export function sortPipelineStages(
  stages: readonly PipelineStage[],
): readonly PipelineStage[] {
  return [...stages].sort((a, b) =>
    a.sequence === b.sequence
      ? a.id.localeCompare(b.id)
      : a.sequence - b.sequence,
  );
}

export function assignTeamByRegion(
  rules: readonly TeamAssignmentRule[],
  region: string,
  fallbackTeamId: string,
): string {
  return rules.find((r) => r.region === region)?.teamId ?? fallbackTeamId;
}

export type OperationResult = "success" | "failed" | "partial";

export interface ModuleOperationLedgerEntry {
  readonly operationId: string;
  readonly inputVersion: string;
  readonly targetVersion: string;
  readonly checksums: Readonly<Record<string, string>>;
  readonly migrationIds: readonly string[];
  readonly elapsedTimeMs: number;
  readonly warnings: readonly string[];
  readonly result: OperationResult;
}

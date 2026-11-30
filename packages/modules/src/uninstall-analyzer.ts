export type UninstallPolicy = "drop" | "preserve";

export interface SharedTableDefinition {
  readonly name: string;
  readonly sharedWithModuleIds: readonly string[];
}

export interface ModuleTable {
  readonly name: string;
  readonly rowCount: number;
}

export interface UninstallRequest {
  readonly moduleId: string;
  readonly dependentModuleIds: readonly string[];
  readonly tables: readonly ModuleTable[];
  readonly sharedTables: readonly SharedTableDefinition[];
  readonly policy: UninstallPolicy;
}

export interface TableImpact {
  readonly name: string;
  readonly rowCount: number;
  readonly policy: UninstallPolicy;
}

export interface UninstallImpactReport {
  readonly moduleId: string;
  readonly blocked: boolean;
  readonly dependentClosure: readonly string[];
  readonly totalRowsAffected: number;
  readonly tables: readonly TableImpact[];
}

export function createUninstallAnalyzer(): {
  analyze(request: UninstallRequest): UninstallImpactReport;
} {
  return {
    analyze(request): UninstallImpactReport {
      const dependentClosure = collectDependentClosure(
        request.dependentModuleIds,
      );
      const tables = request.tables.map((table): TableImpact => {
        const isShared = request.sharedTables.some(
          (shared) => shared.name === table.name,
        );
        const policy: UninstallPolicy = isShared ? "preserve" : request.policy;
        return { name: table.name, rowCount: table.rowCount, policy };
      });
      const totalRowsAffected = tables
        .filter((table) => table.policy === "drop")
        .reduce((sum, table) => sum + table.rowCount, 0);
      return {
        moduleId: request.moduleId,
        blocked: dependentClosure.length > 0,
        dependentClosure,
        totalRowsAffected,
        tables,
      };
    },
  };
}

function collectDependentClosure(
  dependentModuleIds: readonly string[],
): string[] {
  const seen = new Set<string>();
  for (const id of dependentModuleIds) seen.add(id);
  return [...seen].sort();
}

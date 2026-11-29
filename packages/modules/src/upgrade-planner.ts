import type { ModuleManifest } from "./manifest-parser.ts";

export interface MigrationStep {
  readonly fromVersion: string;
  readonly toVersion: string;
  readonly migrationId: string;
  readonly checksum: string;
}

export interface UpgradePlan {
  readonly moduleId: string;
  readonly fromVersion: string;
  readonly toVersion: string;
  readonly steps: readonly MigrationStep[];
  readonly valid: boolean;
  readonly blockingReason: string | null;
}

export interface MigrationRegistry {
  readonly migrations: ReadonlyMap<string, ReadonlyMap<string, MigrationStep>>;
  register(moduleId: string, step: MigrationStep): void;
  getPath(moduleId: string, from: string, to: string): readonly MigrationStep[];
  hasPath(moduleId: string, from: string, to: string): boolean;
}

export function createMigrationRegistry(): MigrationRegistry {
  const migrations = new Map<string, Map<string, MigrationStep>>();

  return {
    get migrations() {
      const result = new Map<string, Map<string, MigrationStep>>();
      for (const [moduleId, versionMap] of migrations) {
        result.set(moduleId, new Map(versionMap));
      }
      return result;
    },

    register(moduleId, step) {
      if (!migrations.has(moduleId)) {
        migrations.set(moduleId, new Map());
      }
      const key = `${step.fromVersion}->${step.toVersion}`;
      migrations.get(moduleId)!.set(key, step);
    },

    getPath(moduleId, from, to) {
      const moduleMigrations = migrations.get(moduleId);
      if (!moduleMigrations) return [];

      const path: MigrationStep[] = [];
      let current = from;
      const visited = new Set<string>();

      while (current !== to) {
        if (visited.has(current)) break;
        visited.add(current);

        let found = false;
        for (const [key, step] of moduleMigrations) {
          if (step.fromVersion === current) {
            path.push(step);
            current = step.toVersion;
            found = true;
            break;
          }
        }
        if (!found) break;
      }

      return path;
    },

    getCompletePath(moduleId, from, to) {
      const path = this.getPath(moduleId, from, to);
      if (path.length === 0) return [];
      const last = path[path.length - 1];
      return last.toVersion === to ? path : [];
    },

    hasPath(moduleId, from, to) {
      return this.getCompletePath(moduleId, from, to).length > 0;
    },
  };
}

export function createUpgradePlanner(registry: MigrationRegistry) {
  return {
    planUpgrade(
      manifest: ModuleManifest,
      targetVersion: string,
    ): UpgradePlan {
      const fromVersion = manifest.version;
      const steps = registry.getPath(manifest.id, fromVersion, targetVersion);
      const completeSteps = registry.getCompletePath(manifest.id, fromVersion, targetVersion);
      const hasCompletePath = completeSteps.length > 0 && completeSteps[completeSteps.length - 1].toVersion === targetVersion;
      const valid = hasCompletePath || fromVersion === targetVersion;
      const blockingReason = valid
        ? null
        : `No migration path from ${fromVersion} to ${targetVersion} for module ${manifest.id}`;

      return {
        moduleId: manifest.id,
        fromVersion,
        toVersion: targetVersion,
        steps,
        valid,
        blockingReason,
      };
    },

    validatePlan(plan: UpgradePlan): { valid: boolean; errors: string[] } {
      const errors: string[] = [];

      // Check for broken chain (gap in versions)
      if (plan.steps.length > 0) {
        let currentVersion = plan.fromVersion;
        for (const step of plan.steps) {
          if (step.fromVersion !== currentVersion) {
            errors.push(
              `Migration chain broken: expected ${currentVersion}, got ${step.fromVersion}`,
            );
            break;
          }
          currentVersion = step.toVersion;
        }

        // Check if chain reaches target
        if (errors.length === 0 && currentVersion !== plan.toVersion) {
          errors.push(
            `Migration chain incomplete: ends at ${currentVersion}, expected ${plan.toVersion}`,
          );
        }
      }

      if (!plan.valid && errors.length === 0) {
        errors.push(plan.blockingReason ?? "Invalid plan");
      }

      const checksums = new Set<string>();
      for (const step of plan.steps) {
        if (checksums.has(step.checksum)) {
          errors.push(`Duplicate checksum: ${step.checksum}`);
        }
        checksums.add(step.checksum);
      }

      return { valid: errors.length === 0, errors };
    },
  };
}
import { createHash } from "node:crypto";

export interface AppliedMigration {
  readonly name: string;
  readonly checksum: string;
  readonly applied_at: string;
}

export function checksumFor(name: string, sql: string): string {
  return createHash("sha256").update(`${name}\u0000${sql}`).digest("hex");
}

export class MigrationLedger {
  private readonly applied = new Map<string, AppliedMigration>();

  record(name: string, checksum: string): AppliedMigration {
    const existing = this.applied.get(name);
    if (existing) {
      return existing;
    }
    const entry: AppliedMigration = {
      name,
      checksum,
      applied_at: new Date().toISOString(),
    };
    this.applied.set(name, entry);
    return entry;
  }

  isApplied(name: string, checksum: string): boolean {
    const existing = this.applied.get(name);
    return existing !== undefined && existing.checksum === checksum;
  }

  list(): readonly AppliedMigration[] {
    return [...this.applied.values()];
  }
}

/**
 * Replay a set of migrations: skip those already applied with the same
 * checksum, record and run the rest. Returns the names actually executed.
 */
export async function replayMigrations(
  ledger: MigrationLedger,
  migrations: ReadonlyArray<{ name: string; sql: string }>,
  run: (migration: { name: string; sql: string }) => Promise<void>,
): Promise<readonly string[]> {
  const executed: string[] = [];
  for (const migration of migrations) {
    const checksum = checksumFor(migration.name, migration.sql);
    if (ledger.isApplied(migration.name, checksum)) {
      continue;
    }
    await run(migration);
    ledger.record(migration.name, checksum);
    executed.push(migration.name);
  }
  return executed;
}

import { describe, expect, test } from "bun:test";
import {
  MigrationLedger,
  checksumFor,
  replayMigrations,
} from "../src/migration-ledger.ts";

const MIGRATION_A = {
  name: "0001_create_partner",
  sql: "CREATE TABLE res_partner (id int)",
};

describe("migration ledger", () => {
  test("records applied migration checksum", () => {
    const ledger = new MigrationLedger();
    const checksum = checksumFor(MIGRATION_A.name, MIGRATION_A.sql);
    const entry = ledger.record(MIGRATION_A.name, checksum);

    expect(entry.name).toBe(MIGRATION_A.name);
    expect(entry.checksum).toMatch(/^[0-9a-f]{64}$/);
    expect(ledger.isApplied(MIGRATION_A.name, checksum)).toBe(true);
    expect(ledger.list()).toHaveLength(1);
  });

  test("replay skips already applied checksum", async () => {
    const ledger = new MigrationLedger();
    const runNames: string[] = [];
    const run = async (migration: { name: string; sql: string }) => {
      runNames.push(migration.name);
    };

    const first = await replayMigrations(ledger, [MIGRATION_A], run);
    expect(first).toEqual([MIGRATION_A.name]);
    expect(runNames).toEqual([MIGRATION_A.name]);

    const second = await replayMigrations(ledger, [MIGRATION_A], run);
    expect(second).toEqual([]);
    expect(runNames).toEqual([MIGRATION_A.name]);
  });

  test("replay runs migration when checksum differs", async () => {
    const ledger = new MigrationLedger();
    const runNames: string[] = [];
    const run = async (migration: { name: string; sql: string }) => {
      runNames.push(migration.name);
    };

    await replayMigrations(ledger, [MIGRATION_A], run);
    const changed = {
      name: MIGRATION_A.name,
      sql: `${MIGRATION_A.sql}, name text`,
    };
    const executed = await replayMigrations(ledger, [changed], run);

    expect(executed).toEqual([MIGRATION_A.name]);
  });
});

import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import type { DbConfig } from "../../kernel/src/connector.ts";
import { ApplicationError } from "../../kernel/src/error-taxonomy.ts";
import type { CliContext } from "../src/db-commands.ts";
import {
  createCliContext,
  destroyCliContext,
  dbInit,
  dbCheck,
  dbBackup,
  dbRestoreCheck,
} from "../src/db-commands.ts";

const TEST_CONFIG: DbConfig = {
  host: "localhost",
  port: 5432,
  database: "test_db",
  user: "test_user",
  password: "test_pass",
  max: 1,
};

describe("db-commands", () => {
  let ctx: CliContext;

  beforeEach(async () => {
    ctx = await createCliContext(TEST_CONFIG);
  });

  afterEach(async () => {
    await destroyCliContext(ctx);
  });

  describe("dbInit", () => {
    it("creates empty schema tables on first run", async () => {
      const result = await dbInit(ctx);
      expect(result.success).toBe(true);
      expect(result.tablesCreated).toBeGreaterThanOrEqual(2);
    });

    it("throws CONFLICT when database already initialized", async () => {
      await dbInit(ctx);
      await expect(dbInit(ctx)).rejects.toThrow(ApplicationError);
      await expect(dbInit(ctx)).rejects.toThrow("CONFLICT");
    });
  });

  describe("dbCheck", () => {
    it("returns initialized=false on empty database", async () => {
      const result = await dbCheck(ctx);
      expect(result.success).toBe(true);
      expect(result.initialized).toBe(false);
      expect(result.tableCount).toBe(0);
    });

    it("returns initialized=true after dbInit", async () => {
      await dbInit(ctx);
      const result = await dbCheck(ctx);
      expect(result.success).toBe(true);
      expect(result.initialized).toBe(true);
      expect(result.tableCount).toBeGreaterThanOrEqual(2);
    });
  });

  describe("dbBackup", () => {
    it("creates backup entry after dbInit", async () => {
      await dbInit(ctx);
      const result = await dbBackup(ctx, "backup-001");
      expect(result.success).toBe(true);
      expect(result.backupId).toBe("backup-001");
    });

    it("throws NOT_FOUND on empty database", async () => {
      await expect(dbBackup(ctx, "backup-001")).rejects.toThrow(
        ApplicationError,
      );
      await expect(dbBackup(ctx, "backup-001")).rejects.toThrow("NOT_FOUND");
    });
  });

  describe("dbRestoreCheck", () => {
    it("returns valid=true for existing backup", async () => {
      await dbInit(ctx);
      await dbBackup(ctx, "backup-002");
      const result = await dbRestoreCheck(ctx, "backup-002");
      expect(result.success).toBe(true);
      expect(result.valid).toBe(true);
      expect(result.backupId).toBe("backup-002");
    });

    it("returns valid=false for non-existing backup", async () => {
      await dbInit(ctx);
      const result = await dbRestoreCheck(ctx, "backup-nonexistent");
      expect(result.success).toBe(true);
      expect(result.valid).toBe(false);
      expect(result.backupId).toBe("backup-nonexistent");
    });
  });
});

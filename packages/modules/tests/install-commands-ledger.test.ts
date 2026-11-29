import { describe, expect, test, beforeEach } from "bun:test";
import { createInstallCommandLedger } from "../src/install-commands-ledger.ts";
import { INSTALL_PHASES } from "../src/install-pipeline.ts";

describe("InstallCommandLedger", () => {
  let ledger: ReturnType<typeof createInstallCommandLedger>;

  beforeEach(() => {
    ledger = createInstallCommandLedger();
  });

  describe("write phase and checkpoint", () => {
    test("writes entry with phase and checkpoint", () => {
      const entry = ledger.write({
        moduleId: "sales",
        phase: "schema",
        checkpoint: "preflight",
        status: "completed",
        startedAt: Date.now(),
        completedAt: Date.now(),
        error: null,
        metadata: { tableCount: 5 },
      });

      expect(entry.operationId).toMatch(/^install:sales:\d+:\d+$/);
      expect(entry.moduleId).toBe("sales");
      expect(entry.phase).toBe("schema");
      expect(entry.checkpoint).toBe("preflight");
      expect(entry.status).toBe("completed");
      expect(entry.metadata).toEqual({ tableCount: 5 });
    });

    test("writes sequential phases with advancing checkpoints", () => {
      ledger.write({
        moduleId: "inventory",
        phase: "preflight",
        checkpoint: null,
        status: "completed",
        startedAt: Date.now(),
        completedAt: Date.now(),
        error: null,
        metadata: {},
      });

      ledger.write({
        moduleId: "inventory",
        phase: "schema",
        checkpoint: "preflight",
        status: "completed",
        startedAt: Date.now(),
        completedAt: Date.now(),
        error: null,
        metadata: {},
      });

      ledger.write({
        moduleId: "inventory",
        phase: "data",
        checkpoint: "schema",
        status: "completed",
        startedAt: Date.now(),
        completedAt: Date.now(),
        error: null,
        metadata: {},
      });

      const entries = ledger.entries.filter((e) => e.moduleId === "inventory");
      expect(entries).toHaveLength(3);
      expect(entries[0].phase).toBe("preflight");
      expect(entries[0].checkpoint).toBeNull();
      expect(entries[1].phase).toBe("schema");
      expect(entries[1].checkpoint).toBe("preflight");
      expect(entries[2].phase).toBe("data");
      expect(entries[2].checkpoint).toBe("schema");
    });

    test("tracks multiple modules independently", () => {
      ledger.write({
        moduleId: "sales",
        phase: "schema",
        checkpoint: "preflight",
        status: "completed",
        startedAt: Date.now(),
        completedAt: Date.now(),
        error: null,
        metadata: {},
      });

      ledger.write({
        moduleId: "inventory",
        phase: "preflight",
        checkpoint: null,
        status: "completed",
        startedAt: Date.now(),
        completedAt: Date.now(),
        error: null,
        metadata: {},
      });

      const salesEntries = ledger.entries.filter((e) => e.moduleId === "sales");
      const inventoryEntries = ledger.entries.filter((e) => e.moduleId === "inventory");

      expect(salesEntries).toHaveLength(1);
      expect(inventoryEntries).toHaveLength(1);
      expect(salesEntries[0].phase).toBe("schema");
      expect(inventoryEntries[0].phase).toBe("preflight");
    });
  });

  describe("read and query", () => {
    test("reads entry by operationId", () => {
      const written = ledger.write({
        moduleId: "hr",
        phase: "commit",
        checkpoint: "data",
        status: "completed",
        startedAt: Date.now(),
        completedAt: Date.now(),
        error: null,
        metadata: { migratedRows: 100 },
      });

      const read = ledger.read(written.operationId);
      expect(read).toEqual(written);
    });

    test("returns undefined for non-existent operationId", () => {
      const read = ledger.read("install:ghost:123:0");
      expect(read).toBeUndefined();
    });

    test("getLatestOperation returns most recent entry", () => {
      ledger.write({
        moduleId: "sales",
        phase: "preflight",
        checkpoint: null,
        status: "completed",
        startedAt: 1000,
        completedAt: 1000,
        error: null,
        metadata: {},
      });

      ledger.write({
        moduleId: "sales",
        phase: "schema",
        checkpoint: "preflight",
        status: "completed",
        startedAt: 2000,
        completedAt: 2000,
        error: null,
        metadata: {},
      });

      const latest = ledger.getLatestOperation("sales");
      expect(latest?.phase).toBe("schema");
      expect(latest?.startedAt).toBe(2000);
    });

    test("getLatestOperation returns undefined for unknown module", () => {
      const latest = ledger.getLatestOperation("unknown");
      expect(latest).toBeUndefined();
    });
  });

  describe("getCheckpoint", () => {
    test("returns latest completed checkpoint", () => {
      ledger.write({
        moduleId: "sales",
        phase: "preflight",
        checkpoint: null,
        status: "completed",
        startedAt: 1000,
        completedAt: 1000,
        error: null,
        metadata: {},
      });

      ledger.write({
        moduleId: "sales",
        phase: "schema",
        checkpoint: "preflight",
        status: "completed",
        startedAt: 2000,
        completedAt: 2000,
        error: null,
        metadata: {},
      });

      ledger.write({
        moduleId: "sales",
        phase: "data",
        checkpoint: "schema",
        status: "completed",
        startedAt: 3000,
        completedAt: 3000,
        error: null,
        metadata: {},
      });

      const checkpoint = ledger.getCheckpoint("sales");
      expect(checkpoint).toBe("schema");
    });

    test("returns null when no completed checkpoints exist", () => {
      const checkpoint = ledger.getCheckpoint("sales");
      expect(checkpoint).toBeNull();
    });

    test("ignores failed entries when computing checkpoint", () => {
      ledger.write({
        moduleId: "sales",
        phase: "schema",
        checkpoint: "preflight",
        status: "completed",
        startedAt: 1000,
        completedAt: 1000,
        error: null,
        metadata: {},
      });

      ledger.write({
        moduleId: "sales",
        phase: "data",
        checkpoint: "schema",
        status: "failed",
        startedAt: 2000,
        completedAt: 2000,
        error: "Connection timeout",
        metadata: {},
      });

      const checkpoint = ledger.getCheckpoint("sales");
      expect(checkpoint).toBe("preflight");
    });

    test("ignores pending/running entries", () => {
      ledger.write({
        moduleId: "sales",
        phase: "preflight",
        checkpoint: null,
        status: "completed",
        startedAt: 1000,
        completedAt: 1000,
        error: null,
        metadata: {},
      });

      ledger.write({
        moduleId: "sales",
        phase: "schema",
        checkpoint: "preflight",
        status: "running",
        startedAt: 2000,
        completedAt: null,
        error: null,
        metadata: {},
      });

      const checkpoint = ledger.getCheckpoint("sales");
      expect(checkpoint).toBe("preflight");
    });
  });

  describe("resumeFromCheckpoint", () => {
    test("returns resume info when last operation failed", () => {
      ledger.write({
        moduleId: "sales",
        phase: "preflight",
        checkpoint: null,
        status: "completed",
        startedAt: 1000,
        completedAt: 1000,
        error: null,
        metadata: {},
      });

      ledger.write({
        moduleId: "sales",
        phase: "schema",
        checkpoint: "preflight",
        status: "completed",
        startedAt: 2000,
        completedAt: 2000,
        error: null,
        metadata: {},
      });

      ledger.write({
        moduleId: "sales",
        phase: "data",
        checkpoint: "schema",
        status: "failed",
        startedAt: 3000,
        completedAt: 3000,
        error: "Disk full",
        metadata: {},
      });

      const resume = ledger.resumeFromCheckpoint("sales");
      expect(resume).not.toBeNull();
      expect(resume?.moduleId).toBe("sales");
      expect(resume?.phase).toBe("data");
      expect(resume?.checkpoint).toBe("schema");
      expect(resume?.status).toBe("pending");
      expect(resume?.metadata.resumed).toBe(true);
      expect(resume?.metadata.originalOperationId).toMatch(/^install:sales:\d+:\d+$/);
    });

    test("returns null when no failed operation exists", () => {
      ledger.write({
        moduleId: "sales",
        phase: "preflight",
        checkpoint: null,
        status: "completed",
        startedAt: 1000,
        completedAt: 1000,
        error: null,
        metadata: {},
      });

      ledger.write({
        moduleId: "sales",
        phase: "schema",
        checkpoint: "preflight",
        status: "completed",
        startedAt: 2000,
        completedAt: 2000,
        error: null,
        metadata: {},
      });

      const resume = ledger.resumeFromCheckpoint("sales");
      expect(resume).toBeNull();
    });

    test("returns null when no checkpoints exist", () => {
      const resume = ledger.resumeFromCheckpoint("sales");
      expect(resume).toBeNull();
    });

    test("resumes to next phase after checkpoint", () => {
      ledger.write({
        moduleId: "sales",
        phase: "preflight",
        checkpoint: null,
        status: "completed",
        startedAt: 1000,
        completedAt: 1000,
        error: null,
        metadata: {},
      });

      ledger.write({
        moduleId: "sales",
        phase: "commit",
        checkpoint: "data",
        status: "failed",
        startedAt: 2000,
        completedAt: 2000,
        error: "Network error",
        metadata: {},
      });

      const resume = ledger.resumeFromCheckpoint("sales");
      expect(resume?.phase).toBe("external");
      expect(resume?.checkpoint).toBe("data");
    });

    test("resumes to commit when checkpoint is data", () => {
      ledger.write({
        moduleId: "sales",
        phase: "data",
        checkpoint: "schema",
        status: "failed",
        startedAt: 1000,
        completedAt: 1000,
        error: "Error",
        metadata: {},
      });

      const resume = ledger.resumeFromCheckpoint("sales");
      expect(resume?.phase).toBe("commit");
    });
  });

  describe("complete install lifecycle", () => {
    test("tracks full install from preflight to external with checkpoints", () => {
      // preflight
      ledger.write({
        moduleId: "finance",
        phase: "preflight",
        checkpoint: null,
        status: "completed",
        startedAt: 1000,
        completedAt: 1000,
        error: null,
        metadata: {},
      });

      // schema
      ledger.write({
        moduleId: "finance",
        phase: "schema",
        checkpoint: "preflight",
        status: "completed",
        startedAt: 2000,
        completedAt: 2000,
        error: null,
        metadata: {},
      });

      // data
      ledger.write({
        moduleId: "finance",
        phase: "data",
        checkpoint: "schema",
        status: "completed",
        startedAt: 3000,
        completedAt: 3000,
        error: null,
        metadata: { rowsMigrated: 5000 },
      });

      // commit
      ledger.write({
        moduleId: "finance",
        phase: "commit",
        checkpoint: "data",
        status: "completed",
        startedAt: 4000,
        completedAt: 4000,
        error: null,
        metadata: {},
      });

      // external
      ledger.write({
        moduleId: "finance",
        phase: "external",
        checkpoint: "commit",
        status: "completed",
        startedAt: 5000,
        completedAt: 5000,
        error: null,
        metadata: {},
      });

      const entries = ledger.entries.filter((e) => e.moduleId === "finance");
      expect(entries).toHaveLength(5);
      expect(entries.map((e) => e.phase)).toEqual([
        "preflight",
        "schema",
        "data",
        "commit",
        "external",
      ]);

      const checkpoint = ledger.getCheckpoint("finance");
      expect(checkpoint).toBe("commit");

      const latest = ledger.getLatestOperation("finance");
      expect(latest?.phase).toBe("external");
      expect(latest?.status).toBe("completed");
    });
  });
});
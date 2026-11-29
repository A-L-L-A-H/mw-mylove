import { describe, it, expect, beforeEach, afterEach } from "bun:test";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  dbBackup,
  dbRestoreCheck,
  runRestoreCheck,
} from "../src/restore-check.ts";

describe("restore-check", () => {
  let workDir: string;
  let sourcePath: string;
  let archivePath: string;

  beforeEach(async () => {
    workDir = await mkdtemp(join(tmpdir(), "restore-check-"));
    sourcePath = join(workDir, "db.sql");
    archivePath = join(workDir, "out", "backup.json");
    await mkdir(join(workDir, "out"), { recursive: true });
    await writeFile(sourcePath, "CREATE TABLE t (id integer);\n", "utf8");
  });

  afterEach(async () => {
    await rm(workDir, { recursive: true, force: true });
  });

  describe("dbBackup", () => {
    it("writes archive artifact containing source contents", async () => {
      const result = await dbBackup(sourcePath, archivePath);
      expect(result.success).toBe(true);
      expect(result.bytesWritten).toBeGreaterThan(0);

      const raw = await readFile(archivePath, "utf8");
      expect(raw).toContain("CREATE TABLE t");
      expect(raw).toContain("mw-db-backup");
      expect(raw).toContain(result.checksum);
    });
  });

  describe("dbRestoreCheck", () => {
    it("returns valid=true exitCode=0 for intact archive", async () => {
      await dbBackup(sourcePath, archivePath);
      const result = await dbRestoreCheck(archivePath);
      expect(result.success).toBe(true);
      expect(result.valid).toBe(true);
      expect(result.exitCode).toBe(0);
    });

    it("returns valid=false exitCode=1 for corrupt archive", async () => {
      await dbBackup(sourcePath, archivePath);
      const raw = await readFile(archivePath, "utf8");
      const parsed = JSON.parse(raw);
      parsed.contents = "tampered data";
      await writeFile(archivePath, JSON.stringify(parsed), "utf8");

      const result = await dbRestoreCheck(archivePath);
      expect(result.success).toBe(false);
      expect(result.valid).toBe(false);
      expect(result.exitCode).toBe(1);
      expect(result.error).toContain("checksum mismatch");
    });

    it("returns exitCode=1 for malformed json", async () => {
      await writeFile(archivePath, "not json at all", "utf8");
      const result = await dbRestoreCheck(archivePath);
      expect(result.valid).toBe(false);
      expect(result.exitCode).toBe(1);
    });

    it("returns exitCode=1 for wrong format marker", async () => {
      await writeFile(
        archivePath,
        JSON.stringify({
          format: "other",
          version: 1,
          checksum: "x",
          contents: "y",
        }),
        "utf8",
      );
      const result = await dbRestoreCheck(archivePath);
      expect(result.valid).toBe(false);
      expect(result.exitCode).toBe(1);
    });
  });

  describe("runRestoreCheck", () => {
    it("exits 1 on corrupt archive", async () => {
      await dbBackup(sourcePath, archivePath);
      const raw = await readFile(archivePath, "utf8");
      await writeFile(
        archivePath,
        raw.replace("CREATE TABLE t", "CORRUPTED"),
        "utf8",
      );
      const code = await runRestoreCheck(archivePath);
      expect(code).toBe(1);
    });

    it("exits 0 on intact archive", async () => {
      await dbBackup(sourcePath, archivePath);
      const code = await runRestoreCheck(archivePath);
      expect(code).toBe(0);
    });
  });
});

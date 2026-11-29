import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

export interface BackupArchive {
  readonly format: "mw-db-backup";
  readonly version: 1;
  readonly sourcePath: string;
  readonly createdAt: string;
  readonly checksum: string;
  readonly contents: string;
}

export interface BackupResult {
  readonly success: true;
  readonly archivePath: string;
  readonly checksum: string;
  readonly bytesWritten: number;
}

export interface RestoreCheckResult {
  readonly success: boolean;
  readonly valid: boolean;
  readonly exitCode: 0 | 1;
  readonly archivePath: string;
  readonly error?: string;
}

function checksumOf(contents: string): string {
  return createHash("sha256").update(contents, "utf8").digest("hex");
}

export async function dbBackup(
  sourcePath: string,
  archivePath: string,
): Promise<BackupResult> {
  const contents = await readFile(sourcePath, "utf8");
  const checksum = checksumOf(contents);
  const archive: BackupArchive = {
    format: "mw-db-backup",
    version: 1,
    sourcePath,
    createdAt: new Date().toISOString(),
    checksum,
    contents,
  };

  await mkdir(dirname(archivePath), { recursive: true });
  const serialized = `${JSON.stringify(archive, null, 2)}\n`;
  await writeFile(archivePath, serialized, "utf8");

  return {
    success: true,
    archivePath,
    checksum,
    bytesWritten: Buffer.byteLength(serialized, "utf8"),
  };
}

type UnknownArchive = Partial<Record<keyof BackupArchive, unknown>>;

function isBackupArchive(value: unknown): value is BackupArchive {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as UnknownArchive;
  return (
    candidate.format === "mw-db-backup" &&
    candidate.version === 1 &&
    typeof candidate.contents === "string" &&
    typeof candidate.sourcePath === "string" &&
    typeof candidate.createdAt === "string" &&
    typeof candidate.checksum === "string"
  );
}

export async function dbRestoreCheck(
  archivePath: string,
): Promise<RestoreCheckResult> {
  let archive: BackupArchive;
  try {
    const raw = await readFile(archivePath, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!isBackupArchive(parsed)) {
      return {
        success: false,
        valid: false,
        exitCode: 1,
        archivePath,
        error: "invalid archive format",
      };
    }
    archive = parsed;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      valid: false,
      exitCode: 1,
      archivePath,
      error: message,
    };
  }

  if (checksumOf(archive.contents) !== archive.checksum) {
    return {
      success: false,
      valid: false,
      exitCode: 1,
      archivePath,
      error: "archive checksum mismatch",
    };
  }

  return { success: true, valid: true, exitCode: 0, archivePath };
}

export async function runRestoreCheck(archivePath: string): Promise<number> {
  const result = await dbRestoreCheck(archivePath);
  return result.exitCode;
}

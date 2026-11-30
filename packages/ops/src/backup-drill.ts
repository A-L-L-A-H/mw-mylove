import { createHash } from "node:crypto";

export type BackupDrillErrorCode =
  "INVALID_FIXTURE" | "CHECKSUM_MISMATCH" | "RESTORE_FAILED";

export class BackupDrillError extends Error {
  readonly code: BackupDrillErrorCode;

  constructor(code: BackupDrillErrorCode, message: string) {
    super(message);
    this.name = "BackupDrillError";
    this.code = code;
  }
}

export interface DatabaseFixture {
  readonly rows: readonly Record<string, unknown>[];
}

export interface ObjectStorageFixture {
  readonly objects: ReadonlyMap<string, string>;
}

export interface BackupSnapshot {
  readonly id: string;
  readonly databaseChecksum: string;
  readonly objectChecksum: string;
  readonly createdAt: number;
  readonly rowCount: number;
  readonly objectCount: number;
}

export interface RestoreResult {
  readonly snapshotId: string;
  readonly restoredRows: number;
  readonly restoredObjects: number;
  readonly databaseChecksumMatch: boolean;
  readonly objectChecksumMatch: boolean;
  readonly success: boolean;
}

function checksum(value: string): string {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export function createBackupSnapshot(
  database: DatabaseFixture,
  storage: ObjectStorageFixture,
  id: string = `backup-${String(Date.now())}`,
): BackupSnapshot {
  const databasePayload = JSON.stringify(database.rows);
  const objectEntries = [...storage.objects.entries()].sort(([a], [b]) =>
    a.localeCompare(b),
  );
  const objectPayload = JSON.stringify(objectEntries);

  return {
    id,
    databaseChecksum: checksum(databasePayload),
    objectChecksum: checksum(objectPayload),
    createdAt: Date.now(),
    rowCount: database.rows.length,
    objectCount: storage.objects.size,
  };
}

export function runRestoreDrill(
  snapshot: BackupSnapshot,
  database: DatabaseFixture,
  storage: ObjectStorageFixture,
): RestoreResult {
  const currentSnapshot = createBackupSnapshot(database, storage, snapshot.id);
  const databaseChecksumMatch =
    currentSnapshot.databaseChecksum === snapshot.databaseChecksum;
  const objectChecksumMatch =
    currentSnapshot.objectChecksum === snapshot.objectChecksum;

  if (!databaseChecksumMatch || !objectChecksumMatch) {
    throw new BackupDrillError(
      "CHECKSUM_MISMATCH",
      `Restore drill checksum mismatch: database=${String(databaseChecksumMatch)} ` +
        `object=${String(objectChecksumMatch)}`,
    );
  }

  if (currentSnapshot.rowCount !== snapshot.rowCount) {
    throw new BackupDrillError(
      "RESTORE_FAILED",
      "Restored row count does not match snapshot",
    );
  }

  return {
    snapshotId: snapshot.id,
    restoredRows: snapshot.rowCount,
    restoredObjects: snapshot.objectCount,
    databaseChecksumMatch,
    objectChecksumMatch,
    success: true,
  };
}

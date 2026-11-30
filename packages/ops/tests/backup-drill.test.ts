import { describe, expect, it } from "bun:test";

import {
  BackupDrillError,
  createBackupSnapshot,
  runRestoreDrill,
  type DatabaseFixture,
  type ObjectStorageFixture,
} from "../src/backup-drill";

const database: DatabaseFixture = {
  rows: [
    { id: 1, name: "alpha" },
    { id: 2, name: "beta" },
  ],
};

const storage: ObjectStorageFixture = {
  objects: new Map([
    ["file1.txt", "content-1"],
    ["file2.txt", "content-2"],
  ]),
};

describe("backup-drill", () => {
  it("restore drill succeeds on fixture with matching checksums", () => {
    const snapshot = createBackupSnapshot(database, storage, "snap-1");
    const result = runRestoreDrill(snapshot, database, storage);

    expect(result.success).toBeTrue();
    expect(result.snapshotId).toBe("snap-1");
    expect(result.restoredRows).toBe(2);
    expect(result.restoredObjects).toBe(2);
    expect(result.databaseChecksumMatch).toBeTrue();
    expect(result.objectChecksumMatch).toBeTrue();
  });

  it("creates snapshot with database and object checksums", () => {
    const snapshot = createBackupSnapshot(database, storage, "snap-2");

    expect(snapshot.databaseChecksum).toMatch(/^[a-f0-9]{64}$/);
    expect(snapshot.objectChecksum).toMatch(/^[a-f0-9]{64}$/);
    expect(snapshot.rowCount).toBe(2);
    expect(snapshot.objectCount).toBe(2);
    expect(snapshot.id).toBe("snap-2");
  });

  it("database checksum changes when rows change", () => {
    const snapshot1 = createBackupSnapshot(database, storage);
    const alteredDb: DatabaseFixture = {
      rows: [...database.rows, { id: 3, name: "gamma" }],
    };
    const snapshot2 = createBackupSnapshot(alteredDb, storage);

    expect(snapshot1.databaseChecksum).not.toBe(snapshot2.databaseChecksum);
  });

  it("object checksum changes when object content changes", () => {
    const snapshot1 = createBackupSnapshot(database, storage);
    const alteredStorage: ObjectStorageFixture = {
      objects: new Map([...storage.objects, ["file1.txt", "changed"]]),
    };
    const snapshot2 = createBackupSnapshot(database, alteredStorage);

    expect(snapshot1.objectChecksum).not.toBe(snapshot2.objectChecksum);
  });

  it("restore drill fails on checksum mismatch", () => {
    const snapshot = createBackupSnapshot(database, storage, "snap-3");
    const alteredDb: DatabaseFixture = {
      rows: [{ id: 1, name: "tampered" }],
    };

    expect(() => runRestoreDrill(snapshot, alteredDb, storage)).toThrow(
      BackupDrillError,
    );
  });

  it("object checksum is order-independent", () => {
    const storageA: ObjectStorageFixture = {
      objects: new Map([
        ["a", "1"],
        ["b", "2"],
      ]),
    };
    const storageB: ObjectStorageFixture = {
      objects: new Map([
        ["b", "2"],
        ["a", "1"],
      ]),
    };

    const snapshotA = createBackupSnapshot(database, storageA);
    const snapshotB = createBackupSnapshot(database, storageB);

    expect(snapshotA.objectChecksum).toBe(snapshotB.objectChecksum);
  });
});

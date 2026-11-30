import { createHash } from "node:crypto";

export type EfakturArchiveChecksum = `sha256:${string}`;

export interface EfakturArchiveSchema {
  readonly schemaVersion: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string | null;
}

export interface EfakturArchiveWrite {
  readonly kind: "efaktur.archive.write";
  readonly documentId: string;
  readonly schema: EfakturArchiveSchema;
  readonly content: string;
  readonly archivedAt: string;
}

export interface EfakturArchiveRedownload {
  readonly kind: "efaktur.archive.redownload";
  readonly checksum: EfakturArchiveChecksum;
  readonly requestedAt: string;
}

export interface EfakturArchiveRecord {
  readonly kind: "efaktur.archive.record";
  readonly documentId: string;
  readonly schema: EfakturArchiveSchema;
  readonly content: string;
  readonly checksum: EfakturArchiveChecksum;
  readonly archivedAt: string;
  readonly redownloads: readonly EfakturArchiveRedownload[];
}

export interface EfakturArchive {
  readonly kind: "efaktur.archive";
  readonly records: readonly EfakturArchiveRecord[];
}

function checksumOf(content: string): EfakturArchiveChecksum {
  return `sha256:${createHash("sha256").update(content).digest("hex")}`;
}

function assertIsoDate(value: string, code: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`${code}: '${value}'`);
  }
}

function assertSchema(schema: EfakturArchiveSchema): void {
  if (schema.effectiveTo === null) {
    throw new Error("EFACTUR_ARCHIVE_EFFECTIVE_TO_REQUIRED");
  }
  assertIsoDate(schema.effectiveFrom, "EFACTUR_ARCHIVE_EFFECTIVE_FROM_INVALID");
  assertIsoDate(schema.effectiveTo, "EFACTUR_ARCHIVE_EFFECTIVE_TO_INVALID");
  if (schema.effectiveFrom >= schema.effectiveTo) {
    throw new Error("EFACTUR_ARCHIVE_EFFECTIVE_ORDER");
  }
}

function freezeRecord(record: EfakturArchiveRecord): EfakturArchiveRecord {
  Object.freeze(record.redownloads);
  return Object.freeze(record);
}

function freezeArchive(
  records: readonly EfakturArchiveRecord[],
): EfakturArchive {
  return Object.freeze({
    kind: "efaktur.archive",
    records: Object.freeze([...records]),
  });
}

export function createEfakturArchive(): EfakturArchive {
  return freezeArchive([]);
}

export function archiveGeneratedEfaktur(
  archive: EfakturArchive,
  write: EfakturArchiveWrite,
): EfakturArchive {
  assertSchema(write.schema);
  const current = archive.records.find(
    (row) => row.documentId === write.documentId,
  );
  if (current !== undefined) {
    if (current.checksum !== checksumOf(write.content)) {
      throw new Error("EFACTUR_ARCHIVE_IMMUTABLE");
    }
    return archive;
  }
  const record: EfakturArchiveRecord = {
    kind: "efaktur.archive.record",
    documentId: write.documentId,
    schema: Object.freeze({ ...write.schema }),
    content: write.content,
    checksum: checksumOf(write.content),
    archivedAt: write.archivedAt,
    redownloads: [],
  };
  return freezeArchive([...archive.records, freezeRecord(record)]);
}

export function recordEfakturRedownload(
  archive: EfakturArchive,
  documentId: string,
  checksum: EfakturArchiveChecksum,
  requestedAt: string,
): EfakturArchive {
  const index = archive.records.findIndex(
    (row) => row.documentId === documentId,
  );
  const current = archive.records[index];
  if (index === -1 || current === undefined) {
    throw new Error("EFACTUR_ARCHIVE_NOT_FOUND");
  }
  if (current.checksum !== checksum) {
    throw new Error("EFACTUR_ARCHIVE_CHECKSUM_MISMATCH");
  }
  const redownload: EfakturArchiveRedownload = {
    kind: "efaktur.archive.redownload",
    checksum,
    requestedAt,
  };
  const updated = freezeRecord({
    ...current,
    redownloads: [...current.redownloads, redownload],
  });
  const records = [...archive.records];
  records[index] = updated;
  return freezeArchive(records);
}

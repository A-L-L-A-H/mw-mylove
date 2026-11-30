import { describe, expect, it } from "bun:test";
import { createHash } from "node:crypto";
import {
  archiveGeneratedEfaktur,
  createEfakturArchive,
  recordEfakturRedownload,
  type EfakturArchiveChecksum,
  type EfakturArchiveWrite,
} from "../src/efaktur-archive";

const content =
  '<?xml version="1.0" encoding="UTF-8"?><faktur schemaVersion="2024.1" />';

const schema = {
  schemaVersion: "2024.1",
  effectiveFrom: "2024-01-01",
  effectiveTo: "2024-12-31",
};

const write: EfakturArchiveWrite = {
  kind: "efaktur.archive.write",
  documentId: "INV-2024-0001",
  schema,
  content,
  archivedAt: "2024-06-01",
};

function expectedChecksum(value: string): EfakturArchiveChecksum {
  return `sha256:${createHash("sha256").update(value).digest("hex")}`;
}

describe("efaktur archive", () => {
  it("archives generated XML as an immutable record", () => {
    const archive = archiveGeneratedEfaktur(createEfakturArchive(), write);
    const record = archive.records[0]!;

    expect(archive.kind).toBe("efaktur.archive");
    expect(record.documentId).toBe("INV-2024-0001");
    expect(record.checksum).toBe(expectedChecksum(content));
    expect(Object.isFrozen(archive)).toBe(true);
    expect(Object.isFrozen(record)).toBe(true);
    expect(Reflect.set(record, "content", "changed")).toBe(false);
    expect(record.content).toBe(content);
  });

  it("keeps an identical archive write idempotent", () => {
    const archive = archiveGeneratedEfaktur(createEfakturArchive(), write);

    const next = archiveGeneratedEfaktur(archive, {
      ...write,
      archivedAt: "2024-06-02",
    });

    expect(next).toBe(archive);
    expect(next.records).toHaveLength(1);
  });

  it("rejects rewriting an archived document with different content", () => {
    const archive = archiveGeneratedEfaktur(createEfakturArchive(), write);

    expect(() =>
      archiveGeneratedEfaktur(archive, {
        ...write,
        content: "changed",
        archivedAt: "2024-06-02",
      }),
    ).toThrow("EFACTUR_ARCHIVE_IMMUTABLE");
  });

  it("records a re-download with matching checksum", () => {
    const archive = archiveGeneratedEfaktur(createEfakturArchive(), write);
    const checksum = archive.records[0]!.checksum;

    const next = recordEfakturRedownload(
      archive,
      write.documentId,
      checksum,
      "2024-06-02",
    );

    expect(archive.records[0]!.redownloads).toHaveLength(0);
    expect(next.records[0]!.redownloads).toEqual([
      {
        kind: "efaktur.archive.redownload",
        checksum: expectedChecksum(content),
        requestedAt: "2024-06-02",
      },
    ]);
    expect(Object.isFrozen(next)).toBe(true);
  });

  it("rejects a re-download with mismatched checksum", () => {
    const archive = archiveGeneratedEfaktur(createEfakturArchive(), write);

    expect(() =>
      recordEfakturRedownload(
        archive,
        write.documentId,
        expectedChecksum("changed"),
        "2024-06-02",
      ),
    ).toThrow("EFACTUR_ARCHIVE_CHECKSUM_MISMATCH");
  });

  it("rejects a re-download for a missing document", () => {
    expect(() =>
      recordEfakturRedownload(
        createEfakturArchive(),
        "MISSING",
        expectedChecksum(content),
        "2024-06-02",
      ),
    ).toThrow("EFACTUR_ARCHIVE_NOT_FOUND");
  });

  it("requires effective-date ownership for the archive schema", () => {
    expect(() =>
      archiveGeneratedEfaktur(createEfakturArchive(), {
        ...write,
        schema: { ...schema, effectiveTo: null },
      }),
    ).toThrow("EFACTUR_ARCHIVE_EFFECTIVE_TO_REQUIRED");

    expect(() =>
      archiveGeneratedEfaktur(createEfakturArchive(), {
        ...write,
        schema: { ...schema, effectiveFrom: "2025-01-01" },
      }),
    ).toThrow("EFACTUR_ARCHIVE_EFFECTIVE_ORDER");
  });
});

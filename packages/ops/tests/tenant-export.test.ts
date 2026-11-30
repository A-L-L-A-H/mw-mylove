import { describe, expect, it } from "bun:test";

import {
  decryptTenantExport,
  exportTenantRecords,
  TenantExportError,
  verifyExportChecksum,
  type TenantRecord,
} from "../src/tenant-export";

const SECRET = "export-secret-key";

const records: readonly TenantRecord[] = [
  { id: "r1", tenantId: "t1", payload: { name: "Alpha" } },
  { id: "r2", tenantId: "t2", payload: { name: "Beta" } },
  { id: "r3", tenantId: "t1", payload: { name: "Gamma" } },
];

describe("tenant-export", () => {
  it("export contains only records owned by tenant", () => {
    const artifact = exportTenantRecords(records, "t1", SECRET);
    const decrypted = decryptTenantExport(artifact, SECRET);

    expect(artifact.recordCount).toBe(2);
    expect(decrypted.map((r) => r.id)).toEqual(["r1", "r3"]);
    expect(decrypted.some((r) => r.tenantId === "t2")).toBeFalse();
  });

  it("export artifact is encrypted (no plaintext payload in ciphertext)", () => {
    const artifact = exportTenantRecords(records, "t1", SECRET);

    expect(artifact.ciphertext).not.toContain("Alpha");
    expect(artifact.ciphertext).not.toContain("Gamma");
    expect(artifact.iv).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(artifact.tag).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("export artifact has checksum and version", () => {
    const artifact = exportTenantRecords(records, "t1", SECRET);

    expect(artifact.version).toBe(1);
    expect(artifact.checksum).toMatch(/^[a-f0-9]{64}$/);
    expect(artifact.tenantId).toBe("t1");
  });

  it("decrypted export matches original records", () => {
    const artifact = exportTenantRecords(records, "t1", SECRET);
    const decrypted = decryptTenantExport(artifact, SECRET);

    expect(decrypted).toEqual([
      { id: "r1", tenantId: "t1", payload: { name: "Alpha" } },
      { id: "r3", tenantId: "t1", payload: { name: "Gamma" } },
    ]);
  });

  it("verifyExportChecksum returns true for valid artifact", () => {
    const artifact = exportTenantRecords(records, "t1", SECRET);
    expect(verifyExportChecksum(artifact, SECRET)).toBeTrue();
  });

  it("verifyExportChecksum fails when ciphertext tampered", () => {
    const artifact = exportTenantRecords(records, "t1", SECRET);
    const tampered = { ...artifact, ciphertext: "invalid-ciphertext" };

    expect(() => verifyExportChecksum(tampered, SECRET)).toThrow(
      TenantExportError,
    );
  });

  it("rejects empty tenant ID", () => {
    expect(() => exportTenantRecords(records, "", SECRET)).toThrow(
      TenantExportError,
    );
  });

  it("rejects empty secret", () => {
    expect(() => exportTenantRecords(records, "t1", "")).toThrow(
      TenantExportError,
    );
  });
});

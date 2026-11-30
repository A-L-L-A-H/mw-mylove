import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";

export type TenantExportErrorCode =
  "INVALID_TENANT" | "INVALID_KEY" | "ENCRYPTION_FAILED";

export class TenantExportError extends Error {
  readonly code: TenantExportErrorCode;

  constructor(code: TenantExportErrorCode, message: string) {
    super(message);
    this.name = "TenantExportError";
    this.code = code;
  }
}

export interface TenantRecord {
  readonly id: string;
  readonly tenantId: string;
  readonly payload: unknown;
}

export interface EncryptedExportArtifact {
  readonly tenantId: string;
  readonly version: number;
  readonly iv: string;
  readonly ciphertext: string;
  readonly tag: string;
  readonly checksum: string;
  readonly recordCount: number;
  readonly createdAt: number;
}

function deriveKey(secret: string): Buffer {
  return createHash("sha256").update(secret, "utf8").digest();
}

export function exportTenantRecords(
  records: readonly TenantRecord[],
  tenantId: string,
  secret: string,
): EncryptedExportArtifact {
  if (!tenantId.trim()) {
    throw new TenantExportError("INVALID_TENANT", "Tenant ID is required");
  }
  if (!secret.trim()) {
    throw new TenantExportError("INVALID_KEY", "Encryption secret is required");
  }

  const owned = records.filter((r) => r.tenantId === tenantId);
  const plaintext = JSON.stringify(owned);
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", deriveKey(secret), iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return {
    tenantId,
    version: 1,
    iv: iv.toString("base64url"),
    ciphertext: encrypted.toString("base64url"),
    tag: tag.toString("base64url"),
    checksum: createHash("sha256").update(plaintext, "utf8").digest("hex"),
    recordCount: owned.length,
    createdAt: Date.now(),
  };
}

export function decryptTenantExport(
  artifact: EncryptedExportArtifact,
  secret: string,
): readonly TenantRecord[] {
  if (!secret.trim()) {
    throw new TenantExportError("INVALID_KEY", "Decryption secret is required");
  }

  try {
    const decipher = createDecipheriv(
      "aes-256-gcm",
      deriveKey(secret),
      Buffer.from(artifact.iv, "base64url"),
    );
    decipher.setAuthTag(Buffer.from(artifact.tag, "base64url"));
    const decrypted = Buffer.concat([
      decipher.update(Buffer.from(artifact.ciphertext, "base64url")),
      decipher.final(),
    ]);
    return JSON.parse(decrypted.toString("utf8")) as TenantRecord[];
  } catch {
    throw new TenantExportError(
      "ENCRYPTION_FAILED",
      "Failed to decrypt tenant export",
    );
  }
}

export function verifyExportChecksum(
  artifact: EncryptedExportArtifact,
  secret: string,
): boolean {
  const records = decryptTenantExport(artifact, secret);
  const plaintext = JSON.stringify(records);
  return (
    createHash("sha256").update(plaintext, "utf8").digest("hex") ===
    artifact.checksum
  );
}

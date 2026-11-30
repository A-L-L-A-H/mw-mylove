export class AttachmentError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "AttachmentError";
  }
}

export type StorageBackend = "db" | "filestore" | "s3";

export interface AttachmentRecord {
  readonly name: string;
  readonly checksum: string;
  readonly backend: StorageBackend;
  readonly mimeType: string;
  readonly size: number;
}

const CHECKSUM_PATTERN = /^[a-f0-9]{64}$/;

export class AttachmentStore {
  private readonly rows = new Map<string, AttachmentRecord>();

  register(input: {
    name: string;
    checksum: string;
    backend: StorageBackend;
    mimeType?: string;
    size?: number;
  }): AttachmentRecord {
    if (!CHECKSUM_PATTERN.test(input.checksum)) {
      throw new AttachmentError(
        "CHECKSUM_INVALID",
        `CHECKSUM_INVALID: checksum must be sha256 hex: ${input.checksum}`,
      );
    }
    if (this.rows.has(input.name)) {
      throw new AttachmentError(
        "ATTACHMENT_EXISTS",
        `ATTACHMENT_EXISTS: attachment already registered: ${input.name}`,
      );
    }
    const record: AttachmentRecord = {
      name: input.name,
      checksum: input.checksum,
      backend: input.backend,
      mimeType: input.mimeType ?? "application/octet-stream",
      size: input.size ?? 0,
    };
    this.rows.set(record.name, record);
    return record;
  }

  get(name: string): AttachmentRecord {
    const record = this.rows.get(name);
    if (!record) {
      throw new AttachmentError(
        "ATTACHMENT_NOT_FOUND",
        `ATTACHMENT_NOT_FOUND: attachment not found: ${name}`,
      );
    }
    return record;
  }
}

export interface SignedUrl {
  readonly url: string;
  readonly expiresAt: number;
}

export class SignedUrlIssuer {
  constructor(readonly policyTtlSeconds: number) {
    if (!(Number.isFinite(policyTtlSeconds) && policyTtlSeconds > 0)) {
      throw new AttachmentError(
        "TTL_INVALID",
        `TTL_INVALID: policy TTL must be positive: ${policyTtlSeconds}`,
      );
    }
  }

  issue(attachmentName: string, nowSeconds: number): SignedUrl {
    return {
      url: `https://attachments.internal/${attachmentName}?token=signed`,
      expiresAt: nowSeconds + this.policyTtlSeconds,
    };
  }

  verify(signed: SignedUrl, nowSeconds: number): void {
    if (nowSeconds > signed.expiresAt) {
      throw new AttachmentError(
        "URL_EXPIRED",
        `URL_EXPIRED: signed URL expired at ${signed.expiresAt}`,
      );
    }
  }
}

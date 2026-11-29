export class ChecksumPolicyError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ChecksumPolicyError";
  }
}

const SHA256_HEX = /^[a-f0-9]{64}$/;

export interface ChecksumEntry {
  readonly path: string;
  readonly sha256: string;
}

export class ChecksumGate {
  constructor(private readonly expected: ChecksumEntry[]) {}

  /**
   * Blocks package discovery when any computed checksum mismatches the
   * recorded expectation: the rejected paths are returned instead of packages.
   */
  admit(computed: ChecksumEntry[]): string[] {
    const expectedByPath = new Map(
      this.expected.map((e) => [e.path, e.sha256]),
    );
    const computedByPath = new Map(computed.map((e) => [e.path, e.sha256]));
    const rejected: string[] = [];
    for (const entry of this.expected) {
      if (!SHA256_HEX.test(entry.sha256)) {
        throw new ChecksumPolicyError(
          "CHECKSUM_FORMAT_INVALID",
          `CHECKSUM_FORMAT_INVALID: expected checksum must be sha256 hex: ${entry.path}`,
        );
      }
      const actual = computedByPath.get(entry.path);
      if (actual === undefined) {
        rejected.push(entry.path);
      } else if (actual !== entry.sha256) {
        rejected.push(entry.path);
      }
    }
    for (const entry of computed) {
      if (!SHA256_HEX.test(entry.sha256)) {
        throw new ChecksumPolicyError(
          "CHECKSUM_FORMAT_INVALID",
          `CHECKSUM_FORMAT_INVALID: computed checksum must be sha256 hex: ${entry.path}`,
        );
      }
      if (!expectedByPath.has(entry.path)) {
        rejected.push(entry.path);
      }
    }
    return [...new Set(rejected)].sort();
  }
}

export interface SignatureVerification {
  readonly packageName: string;
  readonly verifierId: string;
  readonly verifiedAt: number;
  readonly accepted: boolean;
}

export class SignaturePolicy {
  private readonly verifications: SignatureVerification[] = [];

  constructor(readonly trustedVerifiers: string[]) {
    if (trustedVerifiers.length === 0) {
      throw new ChecksumPolicyError(
        "TRUSTED_VERIFIERS_EMPTY",
        "TRUSTED_VERIFIERS_EMPTY: at least one trusted verifier required",
      );
    }
  }

  verify(
    packageName: string,
    verifierId: string,
    verifiedAt: number,
  ): SignatureVerification {
    if (verifiedAt < 0) {
      throw new ChecksumPolicyError(
        "TIMESTAMP_INVALID",
        `TIMESTAMP_INVALID: timestamp must be non-negative: ${verifiedAt}`,
      );
    }
    const accepted = this.trustedVerifiers.includes(verifierId);
    const verification: SignatureVerification = {
      packageName,
      verifierId,
      verifiedAt,
      accepted,
    };
    this.verifications.push(verification);
    return verification;
  }

  recordOf(packageName: string): SignatureVerification {
    const record = this.verifications.findLast(
      (v) => v.packageName === packageName,
    );
    if (!record) {
      throw new ChecksumPolicyError(
        "SIGNATURE_NOT_RECORDED",
        `SIGNATURE_NOT_RECORDED: no signature verification for ${packageName}`,
      );
    }
    return record;
  }
}

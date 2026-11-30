export interface AddonLicense {
  readonly addonId: string;
  readonly name: string;
  readonly license: string;
  readonly edition: "community" | "enterprise";
  readonly provenanceHash: string;
}

export interface LicenseAuditRecord {
  readonly addonId: string;
  readonly license: string;
  readonly edition: "community" | "enterprise";
  readonly reviewedAt: string;
  readonly approved: boolean;
  readonly reason?: string;
}

export class LicenseAuditError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "LicenseAuditError";
    this.code = code;
  }
}

export const KNOWN_LICENSES = [
  "MIT",
  "Apache-2.0",
  "BSD-3-Clause",
  "ISC",
  "MPL-2.0",
  "LGPL-2.1",
  "GPL-3.0",
] as const;

export type KnownLicense = (typeof KNOWN_LICENSES)[number];

export function isKnownLicense(license: string): license is KnownLicense {
  return KNOWN_LICENSES.includes(license as KnownLicense);
}

export function recordLicenseAudit(
  addon: AddonLicense,
  reviewedAt: string,
): LicenseAuditRecord {
  const known = isKnownLicense(addon.license);
  if (!known) {
    return {
      addonId: addon.addonId,
      license: addon.license,
      edition: addon.edition,
      reviewedAt,
      approved: false,
      reason: `unknown license: ${addon.license}`,
    };
  }
  return {
    addonId: addon.addonId,
    license: addon.license,
    edition: addon.edition,
    reviewedAt,
    approved: true,
  };
}

export function assertProductionInstallAllowed(
  records: readonly LicenseAuditRecord[],
): void {
  const blocked = records.filter((r) => !r.approved);
  if (blocked.length > 0) {
    const addons = blocked.map((r) => r.addonId).join(", ");
    throw new LicenseAuditError(
      "UNKNOWN_LICENSE_BLOCKS_INSTALL",
      `production install blocked: unknown license for ${addons}`,
    );
  }
}

export function auditAddonLicenses(
  addons: readonly AddonLicense[],
  reviewedAt: string,
): LicenseAuditRecord[] {
  return addons.map((addon) => recordLicenseAudit(addon, reviewedAt));
}

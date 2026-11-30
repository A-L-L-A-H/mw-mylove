import { describe, expect, it } from "bun:test";
import {
  LicenseAuditError,
  auditAddonLicenses,
  assertProductionInstallAllowed,
  isKnownLicense,
  recordLicenseAudit,
} from "../src/license-audit";

const validAddons = [
  {
    addonId: "core",
    name: "Core",
    license: "MIT",
    edition: "community" as const,
    provenanceHash: "abc",
  },
  {
    addonId: "enterprise",
    name: "Enterprise",
    license: "Apache-2.0",
    edition: "enterprise" as const,
    provenanceHash: "def",
  },
];

const unknownLicenseAddons = [
  {
    addonId: "risky",
    name: "Risky",
    license: "Custom-Proprietary",
    edition: "community" as const,
    provenanceHash: "ghi",
  },
];

const reviewedAt = "2026-11-30T00:00:00.000Z";

describe("license audit", () => {
  it("identifies known licenses", () => {
    expect(isKnownLicense("MIT")).toBe(true);
    expect(isKnownLicense("Apache-2.0")).toBe(true);
    expect(isKnownLicense("Custom")).toBe(false);
  });

  it("records approved audit for known license", () => {
    const record = recordLicenseAudit(validAddons[0], reviewedAt);
    expect(record.approved).toBe(true);
    expect(record.reason).toBeUndefined();
    expect(record.reviewedAt).toBe(reviewedAt);
  });

  it("records rejected audit for unknown license", () => {
    const record = recordLicenseAudit(unknownLicenseAddons[0], reviewedAt);
    expect(record.approved).toBe(false);
    expect(record.reason).toContain("unknown license");
  });

  it("audits multiple addons", () => {
    const records = auditAddonLicenses(validAddons, reviewedAt);
    expect(records).toHaveLength(2);
    expect(records.every((r) => r.approved)).toBe(true);
  });

  it("allows production install when all licenses known", () => {
    const records = auditAddonLicenses(validAddons, reviewedAt);
    expect(() => assertProductionInstallAllowed(records)).not.toThrow();
  });

  it("blocks production install when unknown license present", () => {
    const mixed = [...validAddons, unknownLicenseAddons[0]];
    const records = auditAddonLicenses(mixed, reviewedAt);
    expect(() => assertProductionInstallAllowed(records)).toThrow(
      LicenseAuditError,
    );
    expect(() => assertProductionInstallAllowed(records)).toThrow(
      "production install blocked: unknown license for risky",
    );
  });

  it("includes edition and provenance in record", () => {
    const record = recordLicenseAudit(validAddons[1], reviewedAt);
    expect(record.edition).toBe("enterprise");
    expect(record.license).toBe("Apache-2.0");
  });
});

import { describe, expect, it } from "bun:test";
import {
  auditAddonCompliance,
  findUnlicensedDependencies,
  listAllDependencies,
  recordDependencies,
  recordEditionScope,
  validateEditionScope,
} from "../src/compliance-audit";

const recordedAt = "2026-11-30T00:00:00.000Z";

const capabilities = [
  { capability: "read-data", edition: "community" as const },
  { capability: "write-data", edition: "enterprise" as const },
];

const dependencies = [
  { name: "lodash", version: "4.17.21", license: "MIT", transitive: true },
  { name: "react", version: "18.2.0", license: "MIT", transitive: false },
];

const addon: {
  addonId: string;
  capabilities: typeof capabilities;
  dependencies: typeof dependencies;
} = {
  addonId: "core-addon",
  capabilities,
  dependencies,
};

describe("compliance audit", () => {
  it("records edition scope per capability", () => {
    const record = recordEditionScope(addon.addonId, capabilities, recordedAt);
    expect(record.capabilities).toHaveLength(2);
    expect(record.capabilities[0].edition).toBe("community");
    expect(record.capabilities[1].edition).toBe("enterprise");
  });

  it("records third party dependencies per addon", () => {
    const base = recordEditionScope(addon.addonId, capabilities, recordedAt);
    const record = recordDependencies(base, dependencies);
    expect(record.dependencies).toHaveLength(2);
    expect(record.dependencies[0].license).toBe("MIT");
  });

  it("audits addon compliance in one call", () => {
    const record = auditAddonCompliance(addon, recordedAt);
    expect(record.capabilities).toHaveLength(2);
    expect(record.dependencies).toHaveLength(2);
  });

  it("validates edition scope for a capability", () => {
    const records = [auditAddonCompliance(addon, recordedAt)];
    expect(validateEditionScope(records, "read-data", "community")).toBe(true);
    expect(validateEditionScope(records, "write-data", "enterprise")).toBe(
      true,
    );
    expect(validateEditionScope(records, "write-data", "community")).toBe(
      false,
    );
  });

  it("lists all dependencies across records", () => {
    const records = [auditAddonCompliance(addon, recordedAt)];
    const all = listAllDependencies(records);
    expect(all).toHaveLength(2);
    expect(all.map((d) => d.name)).toEqual(["lodash", "react"]);
  });

  it("finds unlicensed dependencies", () => {
    const badDep = {
      name: "mystery",
      version: "1.0",
      license: "UNKNOWN",
      transitive: false,
    };
    const record = recordDependencies(
      recordEditionScope(addon.addonId, capabilities, recordedAt),
      [...dependencies, badDep],
    );
    const unlicensed = findUnlicensedDependencies([record]);
    expect(unlicensed).toHaveLength(1);
    expect(unlicensed[0].name).toBe("mystery");
  });

  it("returns empty for fully licensed records", () => {
    const records = [auditAddonCompliance(addon, recordedAt)];
    expect(findUnlicensedDependencies(records)).toHaveLength(0);
  });
});

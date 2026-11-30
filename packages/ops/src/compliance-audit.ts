export type EditionScope = "community" | "enterprise";

export interface CapabilityEdition {
  readonly capability: string;
  readonly edition: EditionScope;
}

export interface ThirdPartyDependency {
  readonly name: string;
  readonly version: string;
  readonly license: string;
  readonly transitive: boolean;
}

export interface AddonCompliance {
  readonly addonId: string;
  readonly capabilities: readonly CapabilityEdition[];
  readonly dependencies: readonly ThirdPartyDependency[];
}

export interface ComplianceRecord {
  readonly addonId: string;
  readonly capabilities: readonly CapabilityEdition[];
  readonly dependencies: readonly ThirdPartyDependency[];
  readonly recordedAt: string;
}

export class ComplianceAuditError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(message);
    this.name = "ComplianceAuditError";
    this.code = code;
  }
}

export function recordEditionScope(
  addonId: string,
  capabilities: readonly CapabilityEdition[],
  recordedAt: string,
): ComplianceRecord {
  return {
    addonId,
    capabilities: [...capabilities],
    dependencies: [],
    recordedAt,
  };
}

export function recordDependencies(
  record: ComplianceRecord,
  dependencies: readonly ThirdPartyDependency[],
): ComplianceRecord {
  return {
    ...record,
    dependencies: [...dependencies],
  };
}

export function auditAddonCompliance(
  addon: AddonCompliance,
  recordedAt: string,
): ComplianceRecord {
  const base = recordEditionScope(
    addon.addonId,
    addon.capabilities,
    recordedAt,
  );
  return recordDependencies(base, addon.dependencies);
}

export function validateEditionScope(
  records: readonly ComplianceRecord[],
  capability: string,
  expectedEdition: EditionScope,
): boolean {
  for (const record of records) {
    const cap = record.capabilities.find((c) => c.capability === capability);
    if (cap && cap.edition !== expectedEdition) {
      return false;
    }
  }
  return true;
}

export function listAllDependencies(
  records: readonly ComplianceRecord[],
): ThirdPartyDependency[] {
  const deps: ThirdPartyDependency[] = [];
  for (const record of records) {
    deps.push(...record.dependencies);
  }
  return deps;
}

export function findUnlicensedDependencies(
  records: readonly ComplianceRecord[],
): ThirdPartyDependency[] {
  return listAllDependencies(records).filter(
    (d) => !d.license || d.license === "UNKNOWN",
  );
}

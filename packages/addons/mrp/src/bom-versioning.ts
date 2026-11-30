export type BomVersioningErrorCode =
  "EMPTY_BOM_VERSION" | "NO_ACTIVE_BOM_VERSION";

export class BomVersioningError extends Error {
  readonly code: BomVersioningErrorCode;

  constructor(code: BomVersioningErrorCode, message: string) {
    super(message);
    this.name = "BomVersioningError";
    this.code = code;
  }
}

export interface BomVersionRow {
  readonly version: number;
  readonly effectiveDate: string;
  readonly components: readonly string[];
}

export interface VersionedBom {
  readonly productId: string;
  readonly versions: readonly BomVersionRow[];
}

export function incrementBomVersion(
  bom: VersionedBom,
  effectiveDate: string,
  components: readonly string[],
): VersionedBom {
  if (bom.versions.length === 0) {
    throw new BomVersioningError(
      "EMPTY_BOM_VERSION",
      `BOM '${bom.productId}' has no base version to increment`,
    );
  }
  const latestVersion = Math.max(...bom.versions.map((v) => v.version));
  return {
    productId: bom.productId,
    versions: [
      ...bom.versions,
      { version: latestVersion + 1, effectiveDate, components },
    ],
  };
}

export function selectActiveVersion(
  bom: VersionedBom,
  atDate: string,
): BomVersionRow {
  const applicable = bom.versions
    .filter((version) => version.effectiveDate <= atDate)
    .sort((a, b) => a.effectiveDate.localeCompare(b.effectiveDate));
  const active = applicable.at(-1);
  if (!active) {
    throw new BomVersioningError(
      "NO_ACTIVE_BOM_VERSION",
      `No BOM version is effective on '${atDate}'`,
    );
  }
  return active;
}

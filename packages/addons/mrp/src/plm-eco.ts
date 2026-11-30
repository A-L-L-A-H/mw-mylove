export type EcoErrorCode =
  "ECO_ALREADY_APPLIED" | "ECO_ALREADY_APPROVED" | "ECO_APPROVAL_REQUIRED";

export class EcoError extends Error {
  readonly code: EcoErrorCode;

  constructor(code: EcoErrorCode, message: string) {
    super(message);
    this.name = "EcoError";
    this.code = code;
  }
}

export interface EcoRecord {
  readonly id: string;
  readonly title: string;
  readonly approved: boolean;
  readonly applied: boolean;
  readonly bomVersion?: string;
}

export interface BomVersion {
  readonly productId: string;
  readonly version: string;
}

export function createEco(record: EcoRecord): EcoRecord {
  return record;
}

export function approveEco(record: EcoRecord): EcoRecord {
  if (record.applied) {
    throw new EcoError("ECO_ALREADY_APPLIED", "Applied ECO cannot be approved");
  }
  if (record.approved) {
    throw new EcoError("ECO_ALREADY_APPROVED", "ECO is already approved");
  }
  return { ...record, approved: true };
}

export function applyEco(
  record: EcoRecord,
  bom: BomVersion,
): { eco: EcoRecord; bom: BomVersion } {
  if (!record.approved) {
    throw new EcoError(
      "ECO_APPROVAL_REQUIRED",
      "ECO must be approved before it can be applied",
    );
  }
  if (record.applied) {
    throw new EcoError("ECO_ALREADY_APPLIED", "ECO is already applied");
  }
  return {
    eco: { ...record, applied: true, bomVersion: bom.version },
    bom,
  };
}

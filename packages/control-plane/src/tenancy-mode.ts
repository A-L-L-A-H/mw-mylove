export const TENANCY_MODES = ["db_per_tenant", "shared_db_rls"] as const;

export type TenancyMode = (typeof TENANCY_MODES)[number];

export class TenancyModeConflictError extends Error {
  readonly code = "TENANCY_MODE_CONFLICT";

  constructor() {
    super(
      "TENANCY_MODE_CONFLICT: tenant configuration cannot select multiple tenancy modes.",
    );
    this.name = "TenancyModeConflictError";
  }
}

export function resolveTenancyMode(modes: readonly TenancyMode[]): TenancyMode {
  const uniqueModes = new Set(modes);
  if (uniqueModes.size !== 1) throw new TenancyModeConflictError();
  return modes[0]!;
}

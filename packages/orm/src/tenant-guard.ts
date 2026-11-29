import type { Environment } from "./env-api.ts";

export interface TenantGuardConfig {
  readonly allowedTenants: readonly (string | number)[];
  readonly checkTenantField: string;
}

export class TenantGuardError extends Error {
  readonly code: string;
  readonly tenantId: string | number;
  readonly allowedTenants: readonly (string | number)[];

  constructor(
    code: string,
    message: string,
    tenantId: string | number,
    allowedTenants: readonly (string | number)[],
  ) {
    super(`${code}: ${message}`);
    this.name = "TenantGuardError";
    this.code = code;
    this.tenantId = tenantId;
    this.allowedTenants = allowedTenants;
  }
}

export function validateTenantAccess(
  env: Environment,
  config: TenantGuardConfig,
): void {
  const userTenant = env.tenant;

  if (userTenant === null || userTenant === undefined) {
    throw new TenantGuardError(
      "NO_TENANT",
      "User has no tenant assigned",
      "none",
      config.allowedTenants,
    );
  }

  if (!config.allowedTenants.includes(userTenant)) {
    throw new TenantGuardError(
      "TENANT_NOT_ALLOWED",
      `Tenant ${userTenant} not in allowed tenants: ${config.allowedTenants.join(", ")}`,
      userTenant,
      config.allowedTenants,
    );
  }
}

export function checkTenant(
  record: Record<string, unknown>,
  config: TenantGuardConfig,
): void {
  const recordTenant = record[config.checkTenantField];

  if (recordTenant === undefined || recordTenant === null) {
    return;
  }

  const allowedTenants = config.allowedTenants;

  if (!allowedTenants.includes(recordTenant)) {
    throw new TenantGuardError(
      "CROSS_TENANT_VIOLATION",
      `Cross-tenant access denied: record belongs to tenant ${recordTenant}, ` +
        `user allowed tenants: ${allowedTenants.join(", ")}`,
      recordTenant,
      allowedTenants,
    );
  }
}

export function checkTenantRelation(
  sourceRecord: Record<string, unknown>,
  targetRecord: Record<string, unknown>,
  config: TenantGuardConfig,
): void {
  const sourceTenant = sourceRecord[config.checkTenantField];
  const targetTenant = targetRecord[config.checkTenantField];

  if (sourceTenant === undefined || targetTenant === undefined) {
    return;
  }

  if (sourceTenant !== targetTenant) {
    throw new TenantGuardError(
      "CROSS_TENANT_RELATION",
      `Cross-tenant relation: source tenant ${sourceTenant} != target tenant ${targetTenant}`,
      targetTenant,
      [sourceTenant],
    );
  }
}

export function createTenantGuard(config: TenantGuardConfig): {
  validateAccess: (env: Environment) => void;
  checkRecord: (record: Record<string, unknown>) => void;
  checkRelation: (
    source: Record<string, unknown>,
    target: Record<string, unknown>,
  ) => void;
} {
  return {
    validateAccess: (env) => {
      validateTenantAccess(env, config);
    },
    checkRecord: (record) => {
      checkTenant(record, config);
    },
    checkRelation: (source, target) => {
      checkTenantRelation(source, target, config);
    },
  };
}

export function filterByTenant<T extends Record<string, unknown>>(
  records: readonly T[],
  config: TenantGuardConfig,
): T[] {
  return records.filter((record) => {
    const tenant = record[config.checkTenantField];
    return tenant === undefined || config.allowedTenants.includes(tenant);
  });
}

export function assertSameTenant(
  records: readonly Record<string, unknown>[],
  checkTenantField: string,
): void {
  const tenants = new Set<string | number>();

  for (const record of records) {
    const tenant = record[checkTenantField];
    if (tenant !== undefined && tenant !== null) {
      tenants.add(tenant);
    }
  }

  if (tenants.size > 1) {
    throw new TenantGuardError(
      "MULTIPLE_TENANTS",
      `Records belong to multiple tenants: ${[...tenants].join(", ")}`,
      [...tenants][0],
      [...tenants],
    );
  }
}

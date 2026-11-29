import { ApplicationError } from "./error-taxonomy.ts";

export interface TenantRecord {
  key: string;
  database: string;
}

export interface TenantRegistry {
  resolve(key: string): TenantRecord | undefined;
}

export function resolveTenantDatabase(
  registry: TenantRegistry,
  tenantKey: string,
): string {
  if (!tenantKey) {
    throw new ApplicationError(
      "TENANT_NOT_FOUND",
      "TENANT_NOT_FOUND: empty tenant key",
    );
  }
  const record = registry.resolve(tenantKey);
  if (!record) {
    throw new ApplicationError(
      "TENANT_NOT_FOUND",
      `TENANT_NOT_FOUND: unknown tenant ${tenantKey}`,
    );
  }
  return record.database;
}

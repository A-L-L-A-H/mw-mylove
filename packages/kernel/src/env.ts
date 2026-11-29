export interface Env {
  readonly db: string;
  readonly user: number;
  readonly tenant: string;
  readonly companies: readonly number[];
  readonly lang: string;
  readonly tz: string;
  readonly registry_generation: number;
  readonly request_id: string;
}

export interface EnvInput {
  db: string;
  user: number;
  tenant: string;
  companies?: readonly number[];
  lang?: string;
  tz?: string;
  registry_generation?: number;
  request_id?: string;
}

export function createEnv(input: EnvInput): Env {
  if (!input.tenant || input.tenant.trim() === "") {
    throw new Error("TENANT_REQUIRED: tenant is required");
  }

  return {
    db: input.db,
    user: input.user,
    tenant: input.tenant,
    companies: input.companies ?? [],
    lang: input.lang ?? "en_US",
    tz: input.tz ?? "UTC",
    registry_generation: input.registry_generation ?? 0,
    request_id: input.request_id ?? crypto.randomUUID(),
  };
}

export type { Env as EnvType };

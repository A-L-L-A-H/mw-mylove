export interface Environment {
  readonly user: number | string;
  readonly company: number | string | null;
  readonly context: Readonly<Record<string, unknown>>;
  readonly sudo: boolean;
  readonly auditReason?: string;
}

export interface EnvironmentOptions {
  readonly user?: number | string;
  readonly company?: number | string | null;
  readonly context?: Record<string, unknown>;
  readonly sudo?: boolean;
  readonly auditReason?: string;
}

export class EnvironmentError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "EnvironmentError";
    this.code = code;
  }
}

export function createEnvironment(
  options: EnvironmentOptions = {},
): Environment {
  return {
    user: options.user ?? 1,
    company: options.company ?? null,
    context: options.context ? { ...options.context } : {},
    sudo: options.sudo ?? false,
    auditReason: options.auditReason,
  };
}

export function withUser(env: Environment, user: number | string): Environment {
  return {
    ...env,
    user,
  };
}

export function withCompany(
  env: Environment,
  company: number | string | null,
): Environment {
  return {
    ...env,
    company,
  };
}

export function withContext(
  env: Environment,
  context: Record<string, unknown>,
): Environment {
  return {
    ...env,
    context: { ...env.context, ...context },
  };
}

export function sudoEnvironment(
  env: Environment,
  auditReason: string,
): Environment {
  if (!auditReason || auditReason.trim().length === 0) {
    throw new EnvironmentError(
      "AUDIT_REASON_REQUIRED",
      "sudo requires audit reason",
    );
  }
  return {
    ...env,
    sudo: true,
    auditReason,
  };
}

export function unsetSudo(env: Environment): Environment {
  return {
    user: env.user,
    company: env.company,
    context: env.context,
    sudo: false,
  };
}

export function cloneEnvironment(env: Environment): Environment {
  return {
    ...env,
    context: { ...env.context },
  };
}

export function getContext(env: Environment, key: string): unknown {
  return env.context[key];
}

export function setContext(
  env: Environment,
  key: string,
  value: unknown,
): Environment {
  return withContext(env, { [key]: value });
}

export function isSudo(env: Environment): boolean {
  return env.sudo;
}

export function getAuditReason(env: Environment): string | undefined {
  return env.auditReason;
}

export function requireSudo(env: Environment): Environment {
  if (!env.sudo) {
    throw new EnvironmentError(
      "SUDO_REQUIRED",
      "Operation requires sudo privileges",
    );
  }
  return env;
}

export function requireCapability(
  env: Environment,
  capability: string,
): Environment {
  const capabilities =
    (getContext(env, "capabilities") as readonly string[] | undefined) ?? [];
  if (!capabilities.includes(capability)) {
    throw new EnvironmentError(
      "CAPABILITY_REQUIRED",
      `Capability ${capability} is required`,
    );
  }
  return env;
}

export function sudoWithCapability(
  env: Environment,
  capability: string,
  auditReason: string,
): Environment {
  requireCapability(env, capability);
  return sudoEnvironment(env, auditReason);
}

export function validateEnvironment(env: Environment): void {
  if (env.sudo && (!env.auditReason || env.auditReason.trim().length === 0)) {
    throw new EnvironmentError(
      "AUDIT_REASON_REQUIRED",
      "audit reason must not be empty",
    );
  }
}

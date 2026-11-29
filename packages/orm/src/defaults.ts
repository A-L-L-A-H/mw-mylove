import type { Environment } from "./env-api.ts";

export interface DefaultValue<T = unknown> {
  readonly literal?: T;
  readonly contextKey?: string;
  readonly compute?: (env: Environment) => T;
}

export type DefaultResolver<T = unknown> = (
  env: Environment,
  defaultValue?: DefaultValue<T>,
) => T | undefined;

export function resolveDefault<T>(
  env: Environment,
  defaultValue?: DefaultValue<T>,
): T | undefined {
  if (!defaultValue) {
    return undefined;
  }

  if (defaultValue.compute) {
    return defaultValue.compute(env);
  }

  if (defaultValue.contextKey) {
    const ctxVal = env.context[defaultValue.contextKey];
    if (ctxVal !== undefined) {
      return ctxVal as T;
    }
  }

  return defaultValue.literal;
}

export function applyDefaults<T extends Record<string, unknown>>(
  env: Environment,
  data: T,
  defaults: Record<keyof T, DefaultValue | undefined>,
): T {
  const result = { ...data };
  for (const key of Object.keys(defaults) as Array<keyof T>) {
    const def = defaults[key];
    if (result[key] === undefined) {
      const resolved = resolveDefault(env, def);
      if (resolved !== undefined) {
        result[key] = resolved;
      }
    }
  }
  return result;
}

export function createDefaultResolver<T extends Record<string, unknown>>(
  defaults: Record<keyof T, DefaultValue | undefined>,
): DefaultResolver {
  return (env, _defaultValue) => {
    const data = {} as T;
    return applyDefaults(env, data, defaults) as T;
  };
}

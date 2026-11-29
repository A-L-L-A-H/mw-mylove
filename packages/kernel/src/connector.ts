import { ApplicationError } from "./error-taxonomy.ts";

export interface DbConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  max?: number;
}

export interface Pool {
  readonly config: DbConfig;
  query(sql: string, params?: readonly unknown[]): Promise<unknown[]>;
  close(): Promise<void>;
}

const DEFAULT_MAX = 10;

export function validateDbConfig(config: DbConfig): void {
  const missing: string[] = [];
  if (!config.host) missing.push("host");
  if (!Number.isInteger(config.port) || config.port <= 0) missing.push("port");
  if (!config.database) missing.push("database");
  if (!config.user) missing.push("user");
  if (!config.password) missing.push("password");
  if (
    config.max !== undefined &&
    (!Number.isInteger(config.max) || config.max <= 0)
  ) {
    missing.push("max");
  }
  if (missing.length > 0) {
    throw new ApplicationError(
      "DB_CONFIG_INVALID",
      "DB_CONFIG_INVALID: invalid database config fields",
      {
        fields: missing,
      },
    );
  }
}

export function openPool(config: DbConfig): Pool {
  validateDbConfig(config);
  return {
    config: { ...config, max: config.max ?? DEFAULT_MAX },
    query(): Promise<unknown[]> {
      return Promise.resolve([]);
    },
    close(): Promise<void> {
      return Promise.resolve();
    },
  };
}

export interface LogContext {
  readonly request_id: string;
  readonly tenant_id: string;
  readonly database_id: string;
  readonly user_id: string;
  readonly registry_generation: string;
}

export type LogFields = Record<string, unknown>;

const REDACTED = "[REDACTED]";
const REDACT_KEYS = new Set(["token", "password", "secret", "authorization"]);

export function redact(fields: LogFields): LogFields {
  const out: LogFields = {};
  for (const [key, value] of Object.entries(fields)) {
    if (REDACT_KEYS.has(key.toLowerCase())) {
      out[key] = REDACTED;
    } else if (
      value !== null &&
      typeof value === "object" &&
      !Array.isArray(value)
    ) {
      out[key] = redact(value as LogFields);
    } else {
      out[key] = value;
    }
  }
  return out;
}

export function formatLogLine(context: LogContext, fields: LogFields): string {
  const merged: LogFields = {
    request_id: context.request_id,
    tenant_id: context.tenant_id,
    database_id: context.database_id,
    user_id: context.user_id,
    registry_generation: context.registry_generation,
    ...fields,
  };
  return JSON.stringify(redact(merged));
}

export interface Logger {
  log(fields: LogFields): string;
  info(fields: LogFields): string;
  warn(fields: LogFields): string;
  error(fields: LogFields): string;
}

export function createLogger(context: LogContext): Logger {
  const write = (level: string, fields: LogFields): string =>
    formatLogLine(context, { ...fields, level });

  return {
    log: (fields) => write("log", fields),
    info: (fields) => write("info", fields),
    warn: (fields) => write("warn", fields),
    error: (fields) => write("error", fields),
  };
}

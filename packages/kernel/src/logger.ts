export const REDACTED_VALUE = "[REDACTED]";

const REDACT_KEYS = ["token", "password", "secret", "authorization", "api_key", "apikey"];

export type LogLevel = "debug" | "info" | "warn" | "error";

const LEVEL_ORDER: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

export interface LogFields {
  readonly request_id: string;
  readonly tenant_id: string;
  readonly database_id: string;
  readonly user_id: string;
  readonly registry_generation: number;
  readonly [key: string]: unknown;
}

export interface LogLine {
  readonly ts: string;
  readonly level: LogLevel;
  readonly message: string;
  readonly fields: LogFields;
}

export interface LogSink {
  write(line: LogLine): void;
}

export class MemorySink implements LogSink {
  readonly lines: LogLine[] = [];

  write(line: LogLine): void {
    this.lines.push(line);
  }
}

export function redact(value: unknown): unknown {
  if (value === null || value === undefined) return value;
  if (Array.isArray(value)) {
    return value.map(redact);
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = REDACT_KEYS.some((r) => k.toLowerCase().includes(r)) ? REDACTED_VALUE : redact(v);
    }
    return out;
  }
  return value;
}

export class Logger {
  private readonly minLevel: number;

  constructor(
    private readonly sink: LogSink,
    private readonly baseFields: LogFields,
    minLevel: LogLevel = "debug",
  ) {
    this.minLevel = LEVEL_ORDER[minLevel];
  }

  private emit(level: LogLevel, message: string, extra: Record<string, unknown>): void {
    if (LEVEL_ORDER[level] < this.minLevel) return;
    const merged = { ...this.baseFields, ...extra } as Record<string, unknown>;
    const fields = redact(merged) as LogFields;
    this.sink.write({
      ts: new Date().toISOString(),
      level,
      message,
      fields,
    });
  }

  debug(message: string, extra: Record<string, unknown> = {}): void {
    this.emit("debug", message, extra);
  }

  info(message: string, extra: Record<string, unknown> = {}): void {
    this.emit("info", message, extra);
  }

  warn(message: string, extra: Record<string, unknown> = {}): void {
    this.emit("warn", message, extra);
  }

  error(message: string, extra: Record<string, unknown> = {}): void {
    this.emit("error", message, extra);
  }
}
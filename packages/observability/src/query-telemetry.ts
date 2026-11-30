export type QueryTelemetryErrorCode =
  "INVALID_SQL" | "INVALID_THRESHOLD" | "SERIALIZATION_FAILED";

export class QueryTelemetryError extends Error {
  readonly code: QueryTelemetryErrorCode;

  constructor(code: QueryTelemetryErrorCode, message: string) {
    super(message);
    this.name = "QueryTelemetryError";
    this.code = code;
  }
}

export interface QueryTrace {
  readonly traceId: string;
  readonly sql: string;
  readonly sqlTimeMs: number;
  readonly timestamp: number;
  readonly slow: boolean;
}

export interface QueryTelemetryEntry {
  readonly traceId: string;
  readonly sql: string;
  readonly sqlTimeMs: number;
  readonly timestamp: number;
  readonly slow: boolean;
  readonly paramCount: number;
}

export interface QueryTelemetrySummary {
  readonly total: number;
  readonly slowCount: number;
  readonly avgSqlTimeMs: number;
  readonly maxSqlTimeMs: number;
  readonly entries: readonly QueryTelemetryEntry[];
}

export function recordQueryTrace(
  sql: string,
  sqlTimeMs: number,
  params: readonly unknown[] = [],
  slowThresholdMs: number = 100,
): QueryTelemetryEntry {
  if (!sql.trim()) {
    throw new QueryTelemetryError(
      "INVALID_SQL",
      "SQL statement cannot be empty",
    );
  }
  if (sqlTimeMs < 0) {
    throw new QueryTelemetryError(
      "INVALID_THRESHOLD",
      "SQL time cannot be negative",
    );
  }
  if (slowThresholdMs <= 0) {
    throw new QueryTelemetryError(
      "INVALID_THRESHOLD",
      "Slow threshold must be positive",
    );
  }

  const serialized = JSON.stringify(params);
  if (!serialized) {
    throw new QueryTelemetryError(
      "SERIALIZATION_FAILED",
      "Cannot serialize parameters",
    );
  }

  return {
    traceId: `q-${String(Date.now())}-${Math.random().toString(36).slice(2, 8)}`,
    sql,
    sqlTimeMs,
    timestamp: Date.now(),
    slow: sqlTimeMs > slowThresholdMs,
    paramCount: params.length,
  };
}

export function summarizeTelemetry(
  entries: readonly QueryTelemetryEntry[],
): QueryTelemetrySummary {
  if (entries.length === 0) {
    return {
      total: 0,
      slowCount: 0,
      avgSqlTimeMs: 0,
      maxSqlTimeMs: 0,
      entries: [],
    };
  }

  const sqlTimes = entries.map((e) => e.sqlTimeMs);
  return {
    total: entries.length,
    slowCount: entries.filter((e) => e.slow).length,
    avgSqlTimeMs: sqlTimes.reduce((a, b) => a + b, 0) / sqlTimes.length,
    maxSqlTimeMs: Math.max(...sqlTimes),
    entries: [...entries],
  };
}

export function redactTelemetry(
  entries: readonly QueryTelemetryEntry[],
): string {
  return JSON.stringify(
    entries.map((e) => ({
      traceId: e.traceId,
      sql: e.sql,
      sqlTimeMs: e.sqlTimeMs,
      slow: e.slow,
      timestamp: e.timestamp,
    })),
  );
}

export type IndexAdvisorErrorCode =
  "INVALID_SQL" | "INVALID_TELEMETRY" | "INDEX_CREATION_FORBIDDEN";

export class IndexAdvisorError extends Error {
  readonly code: IndexAdvisorErrorCode;

  constructor(code: IndexAdvisorErrorCode, message: string) {
    super(message);
    this.name = "IndexAdvisorError";
    this.code = code;
  }
}

export interface AdvisorTelemetry {
  readonly sql: string;
  readonly sqlTimeMs: number;
  readonly slow: boolean;
  readonly paramCount: number;
}

export interface IndexCandidate {
  readonly id: string;
  readonly sql: string;
  readonly table: string;
  readonly columns: readonly string[];
  readonly estimatedGainMs: number;
  readonly reason: string;
}

const FROM_PATTERN = /\bfrom\s+([a-z_][a-z0-9_]*)/i;
const WHERE_PATTERN =
  /\bwhere\s+([a-z_][a-z0-9_]*)\s*(?:=|>|<|>=|<=|like|in\b)/i;

export function suggestIndexCandidates(
  telemetry: readonly AdvisorTelemetry[],
): readonly IndexCandidate[] {
  if (telemetry.length === 0) {
    return [];
  }

  const slowEntries = telemetry.filter((e) => e.slow);
  if (slowEntries.length === 0) {
    return [];
  }

  const candidates: IndexCandidate[] = [];
  const seen = new Set<string>();

  for (const entry of slowEntries) {
    if (!entry.sql.trim()) {
      throw new IndexAdvisorError(
        "INVALID_SQL",
        "SQL statement cannot be empty",
      );
    }
    if (entry.sqlTimeMs < 0) {
      throw new IndexAdvisorError(
        "INVALID_TELEMETRY",
        "SQL time cannot be negative",
      );
    }

    const tableMatch = entry.sql.match(FROM_PATTERN);
    const whereMatch = entry.sql.match(WHERE_PATTERN);
    if (!tableMatch || !whereMatch) {
      continue;
    }

    const table = String(tableMatch[1]);
    const column = String(whereMatch[1]);
    const key = `${table}.${column}`;
    if (seen.has(key)) continue;
    seen.add(key);

    candidates.push({
      id: `idx-${table}-${column}`,
      sql: entry.sql,
      table,
      columns: [column],
      estimatedGainMs: Math.round(entry.sqlTimeMs * 0.6),
      reason: `Slow query on ${key} (${String(entry.sqlTimeMs)}ms)`,
    });
  }

  return candidates;
}

export function createIndex(candidate: IndexCandidate): never {
  throw new IndexAdvisorError(
    "INDEX_CREATION_FORBIDDEN",
    `Auto index creation is forbidden for candidate ${candidate.id}`,
  );
}

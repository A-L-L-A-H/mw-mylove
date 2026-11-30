import { describe, expect, it } from "bun:test";

import {
  createIndex,
  IndexAdvisorError,
  suggestIndexCandidates,
  type AdvisorTelemetry,
} from "../src/index-advisor";

describe("index-advisor", () => {
  it("emits index candidate from slow telemetry", () => {
    const telemetry: readonly AdvisorTelemetry[] = [
      {
        sql: "SELECT * FROM users WHERE email = ?",
        sqlTimeMs: 500,
        slow: true,
        paramCount: 1,
      },
    ];

    const candidates = suggestIndexCandidates(telemetry);

    expect(candidates).toHaveLength(1);
    expect(candidates[0].id).toBe("idx-users-email");
    expect(candidates[0].table).toBe("users");
    expect(candidates[0].columns).toEqual(["email"]);
    expect(candidates[0].estimatedGainMs).toBe(300);
    expect(candidates[0].reason).toContain("users.email");
  });

  it("does not emit candidates for fast telemetry", () => {
    const telemetry: readonly AdvisorTelemetry[] = [
      {
        sql: "SELECT * FROM users WHERE email = ?",
        sqlTimeMs: 10,
        slow: false,
        paramCount: 1,
      },
    ];

    const candidates = suggestIndexCandidates(telemetry);
    expect(candidates).toEqual([]);
  });

  it("deduplicates candidates for same table.column", () => {
    const telemetry: readonly AdvisorTelemetry[] = [
      {
        sql: "SELECT * FROM users WHERE email = ?",
        sqlTimeMs: 500,
        slow: true,
        paramCount: 1,
      },
      {
        sql: "SELECT id FROM users WHERE email LIKE ?",
        sqlTimeMs: 400,
        slow: true,
        paramCount: 1,
      },
    ];

    const candidates = suggestIndexCandidates(telemetry);
    expect(candidates).toHaveLength(1);
  });

  it("ignores SQL without WHERE clause", () => {
    const telemetry: readonly AdvisorTelemetry[] = [
      { sql: "SELECT * FROM users", sqlTimeMs: 500, slow: true, paramCount: 0 },
    ];

    const candidates = suggestIndexCandidates(telemetry);
    expect(candidates).toEqual([]);
  });

  it("handles empty telemetry", () => {
    expect(suggestIndexCandidates([])).toEqual([]);
  });

  it("rejects empty SQL in telemetry", () => {
    const telemetry: readonly AdvisorTelemetry[] = [
      { sql: "", sqlTimeMs: 500, slow: true, paramCount: 0 },
    ];

    expect(() => suggestIndexCandidates(telemetry)).toThrow(IndexAdvisorError);
  });

  it("advisor does not auto create index", () => {
    const telemetry: readonly AdvisorTelemetry[] = [
      {
        sql: "SELECT * FROM users WHERE email = ?",
        sqlTimeMs: 500,
        slow: true,
        paramCount: 1,
      },
    ];

    const candidates = suggestIndexCandidates(telemetry);
    expect(() => createIndex(candidates[0])).toThrow(IndexAdvisorError);
  });
});

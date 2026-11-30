import { describe, expect, it } from "bun:test";

import {
  QueryTelemetryError,
  recordQueryTrace,
  redactTelemetry,
  summarizeTelemetry,
} from "../src/query-telemetry";

describe("query-telemetry", () => {
  it("records slow query trace with SQL time", () => {
    const entry = recordQueryTrace(
      "SELECT * FROM users WHERE id = ?",
      250,
      ["secret-value"],
      100,
    );

    expect(entry.sql).toBe("SELECT * FROM users WHERE id = ?");
    expect(entry.sqlTimeMs).toBe(250);
    expect(entry.slow).toBeTrue();
    expect(entry.paramCount).toBe(1);
    expect(entry.traceId).toMatch(/^q-/);
  });

  it("marks fast query as not slow", () => {
    const entry = recordQueryTrace("SELECT 1", 10, [], 100);

    expect(entry.slow).toBeFalse();
    expect(entry.sqlTimeMs).toBe(10);
  });

  it("omits bound parameter values from telemetry entry", () => {
    const entry = recordQueryTrace("SELECT * FROM users WHERE email = ?", 150, [
      "user@secret.com",
      12345,
    ]);

    const serialized = JSON.stringify(entry);
    expect(serialized).not.toContain("user@secret.com");
    expect(serialized).not.toContain("12345");
    expect(entry.paramCount).toBe(2);
  });

  it("redactTelemetry omits bound parameter values", () => {
    const entries = [
      recordQueryTrace("SELECT * FROM accounts WHERE token = ?", 300, [
        "s3cr3t-token",
      ]),
    ];

    const redacted = redactTelemetry(entries);
    expect(redacted).not.toContain("s3cr3t-token");
    expect(redacted).toContain("sqlTimeMs");
    expect(redacted).toContain("300");
  });

  it("summarizes telemetry entries", () => {
    const entries = [
      recordQueryTrace("SELECT 1", 50, [], 100),
      recordQueryTrace("SELECT 2", 200, [], 100),
      recordQueryTrace("SELECT 3", 300, [], 100),
    ];

    const summary = summarizeTelemetry(entries);
    expect(summary.total).toBe(3);
    expect(summary.slowCount).toBe(2);
    expect(summary.avgSqlTimeMs).toBeCloseTo(183.33, 1);
    expect(summary.maxSqlTimeMs).toBe(300);
  });

  it("summarizes empty telemetry", () => {
    const summary = summarizeTelemetry([]);
    expect(summary.total).toBe(0);
    expect(summary.entries).toEqual([]);
  });

  it("rejects empty SQL", () => {
    expect(() => recordQueryTrace("   ", 100)).toThrow(QueryTelemetryError);
  });

  it("rejects negative SQL time", () => {
    expect(() => recordQueryTrace("SELECT 1", -1)).toThrow(QueryTelemetryError);
  });

  it("rejects invalid slow threshold", () => {
    expect(() => recordQueryTrace("SELECT 1", 100, [], 0)).toThrow(
      QueryTelemetryError,
    );
  });
});

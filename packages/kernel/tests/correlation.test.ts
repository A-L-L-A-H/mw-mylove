import { describe, expect, test } from "bun:test";
import { generateUlid, isValidUlid, resolveCorrelationId } from "../src/correlation.ts";
import { Logger, MemorySink, LogFields } from "../src/logger.ts";

const BASE_FIELDS: LogFields = {
  request_id: "unset",
  tenant_id: "tenant-a",
  database_id: "db-1",
  user_id: "user-9",
  registry_generation: 3,
};

describe("request correlation", () => {
  test("missing incoming id generates ULID", () => {
    const result = resolveCorrelationId({});
    expect(isValidUlid(result.request_id)).toBe(true);
  });

  test("blank incoming id generates ULID", () => {
    const result = resolveCorrelationId({ requestId: "  " });
    expect(isValidUlid(result.request_id)).toBe(true);
  });

  test("non-string incoming id generates ULID", () => {
    const result = resolveCorrelationId({ requestId: 42 });
    expect(isValidUlid(result.request_id)).toBe(true);
  });

  test("existing incoming id is preserved", () => {
    const result = resolveCorrelationId({ requestId: "req-abc-123" });
    expect(result.request_id).toBe("req-abc-123");
  });

  test("correlation id propagates into logger context", () => {
    const sink = new MemorySink();
    const correlation = resolveCorrelationId({ requestId: "req-propagate" });
    const logger = new Logger(sink, { ...BASE_FIELDS, request_id: correlation.request_id });
    logger.info("serving", { path: "/api" });

    expect(sink.lines).toHaveLength(1);
    expect(sink.lines[0].fields.request_id).toBe("req-propagate");
    expect((sink.lines[0].fields as Record<string, unknown>).path).toBe("/api");
  });
});
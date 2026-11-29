import { describe, expect, test } from "bun:test";
import { Logger, MemorySink, LogFields, redact, REDACTED_VALUE } from "../src/logger.ts";

const BASE_FIELDS: LogFields = {
  request_id: "req-001",
  tenant_id: "tenant-a",
  database_id: "db-1",
  user_id: "user-9",
  registry_generation: 7,
};

describe("structured logger", () => {
  test("log line contains request_id tenant_id database_id user_id registry_generation", () => {
    const sink = new MemorySink();
    const logger = new Logger(sink, BASE_FIELDS);
    logger.info("handling request", { action: "read" });

    expect(sink.lines).toHaveLength(1);
    const line = sink.lines[0];
    expect(line.level).toBe("info");
    expect(line.message).toBe("handling request");
    expect(line.fields.request_id).toBe("req-001");
    expect(line.fields.tenant_id).toBe("tenant-a");
    expect(line.fields.database_id).toBe("db-1");
    expect(line.fields.user_id).toBe("user-9");
    expect(line.fields.registry_generation).toBe(7);
    expect(line.fields.action).toBe("read");
    expect(typeof line.ts).toBe("string");
  });

  test("redacts token field", () => {
    const sink = new MemorySink();
    const logger = new Logger(sink, BASE_FIELDS);
    logger.info("auth attempt", { token: "super-secret-value", password: "hunter2" });

    expect(sink.lines).toHaveLength(1);
    const fields = sink.lines[0].fields as Record<string, unknown>;
    expect(fields.token).toBe(REDACTED_VALUE);
    expect(fields.password).toBe(REDACTED_VALUE);
    expect(fields.token).not.toBe("super-secret-value");
  });

  test("redacts nested token field in objects and arrays", () => {
    const result = redact({
      token: "abc",
      nested: { apiKey: "xyz", value: 1 },
      list: [{ secret: "s" }],
    }) as Record<string, unknown>;
    expect(result.token).toBe(REDACTED_VALUE);
    const nested = result.nested as Record<string, unknown>;
    expect(nested.apiKey).toBe(REDACTED_VALUE);
    expect(nested.value).toBe(1);
    const list = result.list as Record<string, unknown>[];
    expect(list[0].secret).toBe(REDACTED_VALUE);
  });

  test("respects minimum level", () => {
    const sink = new MemorySink();
    const logger = new Logger(sink, BASE_FIELDS, "warn");
    logger.debug("too low");
    logger.info("still low");
    logger.warn("captured");
    expect(sink.lines).toHaveLength(1);
    expect(sink.lines[0].level).toBe("warn");
  });

  test("error level logs emitted", () => {
    const sink = new MemorySink();
    const logger = new Logger(sink, BASE_FIELDS);
    logger.error("boom", { code: "INTERNAL" });
    expect(sink.lines[0].level).toBe("error");
    expect((sink.lines[0].fields as Record<string, unknown>).code).toBe("INTERNAL");
  });
});
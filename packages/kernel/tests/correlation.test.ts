import { describe, expect, test } from "bun:test";
import { isValidUlid, resolveCorrelationId } from "../src/correlation.ts";
import type { LogContext } from "../src/logger.ts";
import { createLogger } from "../src/logger.ts";

const CONTEXT: LogContext = {
  request_id: "unset",
  tenant_id: "tenant-a",
  database_id: "db-1",
  user_id: "user-9",
  registry_generation: "gen-3",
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
    const correlation = resolveCorrelationId({ requestId: "req-propagate" });
    const logger = createLogger({
      ...CONTEXT,
      request_id: correlation.request_id,
    });
    const parsed = JSON.parse(logger.info({ msg: "serving", path: "/api" }));
    expect(parsed.request_id).toBe("req-propagate");
    expect(parsed.path).toBe("/api");
    expect(parsed.level).toBe("info");
  });
});

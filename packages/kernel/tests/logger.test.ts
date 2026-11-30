import { describe, it, expect } from "bun:test";
import type { LogContext } from "../src/logger.ts";
import { createLogger, formatLogLine, redact } from "../src/logger.ts";

const CONTEXT: LogContext = {
  request_id: "01JREQ0001",
  tenant_id: "tenant-a",
  database_id: "db-a",
  user_id: "user-1",
  registry_generation: "gen-7",
};

describe("logger", () => {
  describe("formatLogLine", () => {
    it("contains request_id tenant_id database_id user_id registry_generation", () => {
      const line = formatLogLine(CONTEXT, { msg: "hello" });
      expect(line).toContain("01JREQ0001");
      expect(line).toContain("tenant-a");
      expect(line).toContain("db-a");
      expect(line).toContain("user-1");
      expect(line).toContain("gen-7");
      const parsed = JSON.parse(line);
      expect(parsed.request_id).toBe("01JREQ0001");
      expect(parsed.tenant_id).toBe("tenant-a");
      expect(parsed.database_id).toBe("db-a");
      expect(parsed.user_id).toBe("user-1");
      expect(parsed.registry_generation).toBe("gen-7");
      expect(parsed.msg).toBe("hello");
    });
  });

  describe("redact", () => {
    it("redacts token field", () => {
      const line = formatLogLine(CONTEXT, { token: "abc123" });
      expect(line).not.toContain("abc123");
      const parsed = JSON.parse(line);
      expect(parsed.token).toBe("[REDACTED]");
    });

    it("redacts nested token fields", () => {
      const out = redact({ auth: { token: "topsecret", user: "x" } });
      const nested = out.auth as Record<string, unknown>;
      expect(nested.token).toBe("[REDACTED]");
      expect(nested.user).toBe("x");
    });

    it("leaves non-sensitive fields untouched", () => {
      const out = redact({ request_id: "r1", count: 3 });
      expect(out.request_id).toBe("r1");
      expect(out.count).toBe(3);
    });
  });

  describe("createLogger", () => {
    it("emits level field", () => {
      const logger = createLogger(CONTEXT);
      const infoLine = JSON.parse(logger.info({ msg: "a" }));
      expect(infoLine.level).toBe("info");
      const errorLine = JSON.parse(logger.error({ msg: "b" }));
      expect(errorLine.level).toBe("error");
      expect(errorLine.request_id).toBe("01JREQ0001");
    });
  });
});

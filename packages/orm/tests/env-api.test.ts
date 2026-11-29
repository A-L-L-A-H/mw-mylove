import { describe, expect, test } from "bun:test";
import {
  createEnvironment,
  withUser,
  withCompany,
  withContext,
  sudoEnvironment,
  unsetSudo,
  cloneEnvironment,
  getContext,
  setContext,
  isSudo,
  getAuditReason,
  requireSudo,
  requireCapability,
  sudoWithCapability,
  validateEnvironment,
} from "../src/env-api.ts";

describe("env-api (W044)", () => {
  test("withUser returns new environment", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: false,
    });
    const newEnv = withUser(env, 2);

    expect(newEnv.user).toBe(2);
    expect(env.user).toBe(1); // Original unchanged
  });

  test("sudo equivalent requires capability and audit reason", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: false,
    });

    // Valid audit reason
    const sudoEnv = sudoEnvironment(env, "admin action");
    expect(sudoEnv.sudo).toBe(true);
    expect(sudoEnv.auditReason).toBe("admin action");

    // Empty audit reason throws
    expect(() => sudoEnvironment(env, "")).toThrow(
      "sudo requires audit reason",
    );
    expect(() => sudoEnvironment(env, "   ")).toThrow(
      "sudo requires audit reason",
    );
  });

  test("createEnvironment with defaults", () => {
    const env = createEnvironment();

    expect(env.user).toBe(1);
    expect(env.company).toBeNull();
    expect(env.context).toEqual({});
    expect(env.sudo).toBe(false);
    expect(env.auditReason).toBeUndefined();
  });

  test("createEnvironment with all options", () => {
    const env = createEnvironment({
      user: 42,
      company: 7,
      context: { lang: "en_US", tz: "UTC" },
      sudo: true,
      auditReason: "test action",
    });

    expect(env.user).toBe(42);
    expect(env.company).toBe(7);
    expect(env.context.lang).toBe("en_US");
    expect(env.context.tz).toBe("UTC");
    expect(env.sudo).toBe(true);
    expect(env.auditReason).toBe("test action");
  });

  test("withCompany returns new environment", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: false,
    });
    const newEnv = withCompany(env, 5);

    expect(newEnv.company).toBe(5);
    expect(env.company).toBe(1); // Original unchanged
  });

  test("withCompany accepts null", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: false,
    });
    const newEnv = withCompany(env, null);

    expect(newEnv.company).toBeNull();
  });

  test("withContext merges context", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: { lang: "en_US" },
      sudo: false,
    });
    const newEnv = withContext(env, { tz: "UTC", lang: "fr_FR" });

    expect(newEnv.context.lang).toBe("fr_FR");
    expect(newEnv.context.tz).toBe("UTC");
    expect(env.context.lang).toBe("en_US"); // Original unchanged
    expect(env.context.tz).toBeUndefined();
  });

  test("unsetSudo removes sudo", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: true,
      auditReason: "test",
    });
    const newEnv = unsetSudo(env);

    expect(newEnv.sudo).toBe(false);
    expect(newEnv.auditReason).toBeUndefined();
    expect(env.sudo).toBe(true); // Original unchanged
  });

  test("cloneEnvironment deep clones context", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: { nested: { a: 1 } },
      sudo: false,
    });
    const cloned = cloneEnvironment(env);

    expect(cloned.context).toEqual(env.context);
    expect(cloned.context).not.toBe(env.context);
  });

  test("getContext returns context value", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: { key: "value" },
      sudo: false,
    });
    expect(getContext(env, "key")).toBe("value");
    expect(getContext(env, "missing")).toBeUndefined();
  });

  test("setContext returns new environment with updated context", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: { key: "old" },
      sudo: false,
    });
    const newEnv = setContext(env, "key", "new");

    expect(newEnv.context.key).toBe("new");
    expect(env.context.key).toBe("old"); // Original unchanged
  });

  test("isSudo returns true for sudo environment", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: true,
    });
    const normalEnv = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: false,
    });

    expect(isSudo(env)).toBe(true);
    expect(isSudo(normalEnv)).toBe(false);
  });

  test("getAuditReason returns audit reason", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: true,
      auditReason: "reason",
    });
    const noReasonEnv = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: false,
    });

    expect(getAuditReason(env)).toBe("reason");
    expect(getAuditReason(noReasonEnv)).toBeUndefined();
  });

  test("requireSudo throws when not sudo", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: false,
    });
    const sudoEnv = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: true,
    });

    expect(() => requireSudo(env)).toThrow(
      "Operation requires sudo privileges",
    );
    expect(() => requireSudo(sudoEnv)).not.toThrow();
  });

  test("requireCapability throws when capability missing", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: { capabilities: ["read"] },
      sudo: false,
    });
    const envAll = createEnvironment({
      user: 1,
      company: 1,
      context: { capabilities: ["read", "write"] },
      sudo: false,
    });

    expect(() => requireCapability(env, "write")).toThrow(
      "Capability write is required",
    );
    expect(() => requireCapability(envAll, "read")).not.toThrow();
  });

  test("sudoWithCapability combines sudo and capability check", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: { capabilities: ["admin"] },
      sudo: false,
    });

    const result = sudoWithCapability(env, "admin", "admin action");
    expect(result.sudo).toBe(true);
    expect(result.auditReason).toBe("admin action");

    // Missing capability throws
    expect(() => sudoWithCapability(env, "super_admin", "action")).toThrow(
      "Capability super_admin is required",
    );
  });

  test("validateEnvironment throws for sudo without audit reason", () => {
    const badEnv = {
      ...createEnvironment({ user: 1, company: 1, context: {}, sudo: true }),
      auditReason: undefined,
    };
    const goodEnv = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: false,
    });
    const goodSudoEnv = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: true,
      auditReason: "reason",
    });

    expect(() => validateEnvironment(badEnv)).toThrow(
      "audit reason must not be empty",
    );
    expect(() => validateEnvironment(goodEnv)).not.toThrow();
    expect(() => validateEnvironment(goodSudoEnv)).not.toThrow();
  });

  test("validateEnvironment throws for empty audit reason", () => {
    const badEnv = {
      ...createEnvironment({ user: 1, company: 1, context: {}, sudo: true }),
      auditReason: "   ",
    };

    expect(() => validateEnvironment(badEnv)).toThrow(
      "audit reason must not be empty",
    );
  });
});

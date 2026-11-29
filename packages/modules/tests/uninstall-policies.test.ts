import { describe, expect, test, beforeEach } from "bun:test";
import { createUninstallPolicyEngine } from "../src/uninstall-policies.ts";

describe("UninstallPolicyEngine", () => {
  let engine: ReturnType<typeof createUninstallPolicyEngine>;

  beforeEach(() => {
    engine = createUninstallPolicyEngine();
  });

  test("explicit_destructive requires approval token", () => {
    const decision = engine.evaluate({
      policy: "explicit_destructive",
      moduleId: "sales",
      totalRowsAffected: 100,
    });

    expect(decision.allowed).toBe(false);
  });

  test("explicit_destructive rejects token for wrong module", () => {
    const decision = engine.evaluate({
      policy: "explicit_destructive",
      moduleId: "sales",
      approvalToken: { value: "tok-1", moduleId: "inventory" },
      totalRowsAffected: 100,
    });

    expect(decision.allowed).toBe(false);
  });

  test("explicit_destructive allows with valid token", () => {
    const decision = engine.evaluate({
      policy: "explicit_destructive",
      moduleId: "sales",
      approvalToken: { value: "tok-1", moduleId: "sales" },
      totalRowsAffected: 100,
    });

    expect(decision.allowed).toBe(true);
  });

  test("preserve policy keeps business rows", () => {
    const decision = engine.evaluate({
      policy: "preserve",
      moduleId: "sales",
      totalRowsAffected: 500,
    });

    expect(decision.allowed).toBe(true);
    expect(decision.reason).toContain("preserve");
  });

  test("explicit_destructive rejects empty token value", () => {
    const decision = engine.evaluate({
      policy: "explicit_destructive",
      moduleId: "sales",
      approvalToken: { value: "", moduleId: "sales" },
      totalRowsAffected: 0,
    });

    expect(decision.allowed).toBe(false);
  });
});

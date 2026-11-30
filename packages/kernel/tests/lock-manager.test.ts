import { describe, expect, test } from "bun:test";
import { createLockManager } from "../src/lock-manager.ts";

describe("lock manager", () => {
  test("second acquire on same database fails", () => {
    const lockManager = createLockManager();
    lockManager.acquire("erp_acme");
    expect(() => lockManager.acquire("erp_acme")).toThrow("LOCK_CONFLICT");
  });

  test("release allows next acquire", () => {
    const lockManager = createLockManager();
    lockManager.acquire("erp_acme");
    lockManager.release("erp_acme");
    expect(() => lockManager.acquire("erp_acme")).not.toThrow();
  });
});

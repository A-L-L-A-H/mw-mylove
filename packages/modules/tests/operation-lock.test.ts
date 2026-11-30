import { describe, expect, test, beforeEach } from "bun:test";
import {
  createOperationLockManager,
  MODULE_OP_BUSY,
} from "../src/operation-lock.ts";

describe("OperationLockManager", () => {
  let manager: ReturnType<typeof createOperationLockManager>;

  beforeEach(() => {
    manager = createOperationLockManager();
  });

  test("second install on same database rejected", () => {
    const first = manager.acquire({
      databaseId: "db-1",
      operation: "install",
      owner: "agent-a",
    });
    const second = manager.acquire({
      databaseId: "db-1",
      operation: "install",
      owner: "agent-b",
    });

    expect(first.acquired).toBe(true);
    expect(second.acquired).toBe(false);
    expect(second.lockOwner).toBe("agent-a");
  });

  test("lock timeout returns MODULE_OP_BUSY", () => {
    let clock = 1000;
    const timed = createOperationLockManager(() => clock);
    timed.acquire({ databaseId: "db-1", operation: "install", owner: "a" });
    const blocked = timed.acquire({
      databaseId: "db-1",
      operation: "install",
      owner: "b",
      timeoutMs: 30_000,
    });
    expect(blocked.errorCode).toBe(MODULE_OP_BUSY);

    clock += 31_000;

    const result = timed.acquire({
      databaseId: "db-1",
      operation: "install",
      owner: "b",
      timeoutMs: 30_000,
    });

    expect(result.acquired).toBe(true);
  });

  test("acquire while held returns MODULE_OP_BUSY error code", () => {
    manager.acquire({ databaseId: "db-2", operation: "install", owner: "a" });
    const result = manager.acquire({
      databaseId: "db-2",
      operation: "install",
      owner: "b",
    });

    expect(result.errorCode).toBe(MODULE_OP_BUSY);
  });

  test("release by non-owner fails", () => {
    manager.acquire({ databaseId: "db-3", operation: "install", owner: "a" });

    expect(manager.release("db-3", "b")).toBe(false);
    expect(manager.holder("db-3")?.owner).toBe("a");
  });

  test("release by owner frees lock", () => {
    manager.acquire({ databaseId: "db-4", operation: "install", owner: "a" });

    expect(manager.release("db-4", "a")).toBe(true);
    expect(manager.holder("db-4")).toBeNull();
  });

  test("holder reports owner and operation", () => {
    manager.acquire({
      databaseId: "db-5",
      operation: "upgrade",
      owner: "agent-x",
    });

    expect(manager.holder("db-5")).toEqual({
      owner: "agent-x",
      operation: "upgrade",
    });
  });
});

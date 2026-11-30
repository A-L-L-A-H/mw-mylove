import { describe, expect, test } from "bun:test";
import {
  assertVersionMatch,
  applyOptimisticVersion,
  nextVersion,
  ConcurrencyError,
} from "../src/optimistic-version.ts";

describe("optimistic-version (W054)", () => {
  test("matching version write succeeds", () => {
    expect(() => assertVersionMatch(3, 3)).not.toThrow();
  });

  test("stale version write throws CONCURRENCY_CONFLICT", () => {
    expect(() => assertVersionMatch(2, 5)).toThrow(ConcurrencyError);
    expect(() => assertVersionMatch(2, 5)).toThrow("CONCURRENCY_CONFLICT");
  });

  test("future version write throws CONCURRENCY_CONFLICT", () => {
    expect(() => assertVersionMatch(10, 5)).toThrow("CONCURRENCY_CONFLICT");
  });

  test("matching version returns incremented version", () => {
    expect(assertVersionMatch(3, 3)).toBe(4);
  });

  test("no expected version returns incremented version", () => {
    expect(assertVersionMatch(undefined, 3)).toBe(4);
  });

  test("no expected and no actual version returns 1", () => {
    expect(assertVersionMatch(undefined, undefined)).toBe(1);
  });

  test("expected version with no actual version throws", () => {
    expect(() => assertVersionMatch(1, undefined)).toThrow(
      "CONCURRENCY_CONFLICT",
    );
  });

  test("ConcurrencyError carries metadata", () => {
    try {
      assertVersionMatch(2, 5);
    } catch (error) {
      expect(error).toBeInstanceOf(ConcurrencyError);
      expect((error as ConcurrencyError).code).toBe("CONCURRENCY_CONFLICT");
      expect((error as ConcurrencyError).expectedVersion).toBe(2);
      expect((error as ConcurrencyError).actualVersion).toBe(5);
    }
  });

  test("nextVersion increments", () => {
    expect(nextVersion(0)).toBe(1);
    expect(nextVersion(41)).toBe(42);
  });

  test("applyOptimisticVersion succeeds with matching version", () => {
    const record = { id: 1, name: "A", __version: 3 };
    const updated = applyOptimisticVersion(record, "__version", 3);
    expect(updated.__version).toBe(4);
    expect(updated.name).toBe("A");
    expect(updated.id).toBe(1);
  });

  test("applyOptimisticVersion does not mutate original record", () => {
    const record = { id: 1, __version: 1 };
    applyOptimisticVersion(record, "__version", 1);
    expect(record.__version).toBe(1);
  });

  test("applyOptimisticVersion throws on stale version", () => {
    const record = { id: 1, __version: 7 };
    expect(() => applyOptimisticVersion(record, "__version", 2)).toThrow(
      "CONCURRENCY_CONFLICT",
    );
  });

  test("applyOptimisticVersion uses default version field", () => {
    const record = { id: 1, __version: 2 };
    const updated = applyOptimisticVersion(record, "__version", 2);
    expect(updated.__version).toBe(3);
  });

  test("applyOptimisticVersion with custom field name", () => {
    const record = { id: 1, rev: 5 };
    const updated = applyOptimisticVersion(record, "rev", 5);
    expect(updated.rev).toBe(6);
  });

  test("applyOptimisticVersion with no expected version succeeds", () => {
    const record = { id: 1, __version: 9 };
    const updated = applyOptimisticVersion(record, "__version");
    expect(updated.__version).toBe(10);
  });

  test("applyOptimisticVersion on new record without version field", () => {
    const record = { id: 1, name: "New" };
    const updated = applyOptimisticVersion(record, "__version");
    expect(updated.__version).toBe(1);
  });
});

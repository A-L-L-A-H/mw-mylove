import { describe, expect, it } from "bun:test";
import { RecursionGuard, RecursionGuardError } from "../src/recursion-guard";

describe("RecursionGuard", () => {
  it("allows nested execution within depth and rejects cycles or overflow", () => {
    const guard = new RecursionGuard(2);

    const out = guard.run("a", [], (s1) => guard.run("b", s1, () => "ok"));
    expect(out).toBe("ok");

    expect(() => guard.run("a", ["a"], () => "x")).toThrow(RecursionGuardError);
    expect(() => guard.run("c", ["a", "b"], () => "x")).toThrow(
      RecursionGuardError,
    );
  });
});

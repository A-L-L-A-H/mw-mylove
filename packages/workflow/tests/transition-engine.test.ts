import { describe, expect, it } from "bun:test";
import { validateStateMachine } from "../src/state-definitions";
import { TransitionError, applyTransition } from "../src/transition-engine";

const machine = validateStateMachine({
  id: "order",
  initial: "draft",
  states: [
    { name: "draft" },
    { name: "confirmed" },
    { name: "paid", terminal: true },
  ],
  transitions: [
    { from: "draft", to: "confirmed", event: "confirm" },
    { from: "confirmed", to: "paid", event: "pay" },
  ],
});

describe("applyTransition", () => {
  it("transitions to target state when rule and guard pass", () => {
    const next = applyTransition({
      machine,
      currentState: "draft",
      event: "confirm",
      context: { total: 100 },
      guard: (ctx) => (ctx?.total ?? 0) > 0,
    });
    expect(next).toBe("confirmed");
  });

  it("throws INVALID_TRANSITION for disallowed event", () => {
    expect(() =>
      applyTransition({ machine, currentState: "draft", event: "pay" }),
    ).toThrow(TransitionError);
  });

  it("throws GUARD_REJECTED when guard returns false", () => {
    expect(() =>
      applyTransition({
        machine,
        currentState: "draft",
        event: "confirm",
        guard: () => false,
      }),
    ).toThrow(TransitionError);
  });
});

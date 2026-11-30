import { describe, expect, it } from "bun:test";
import {
  StateDefinitionError,
  isTerminalState,
  validateStateMachine,
} from "../src/state-definitions";

describe("state-definitions", () => {
  it("validates a state machine and identifies terminal states", () => {
    const def = validateStateMachine({
      id: "invoice",
      initial: "draft",
      states: [
        { name: "draft" },
        { name: "posted" },
        { name: "cancelled", terminal: true },
      ],
      transitions: [
        { from: "draft", to: "posted", event: "post" },
        { from: "draft", to: "cancelled", event: "cancel" },
      ],
    });

    expect(def.initial).toBe("draft");
    expect(isTerminalState(def, "cancelled")).toBe(true);
    expect(isTerminalState(def, "draft")).toBe(false);
  });

  it("throws MISSING_INITIAL when initial state is absent", () => {
    expect(() =>
      validateStateMachine({
        id: "bad",
        initial: "none",
        states: [{ name: "draft" }],
        transitions: [],
      }),
    ).toThrow(StateDefinitionError);
  });
});

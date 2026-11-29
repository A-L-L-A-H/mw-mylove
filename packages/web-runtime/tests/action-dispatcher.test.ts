import { describe, expect, test } from "bun:test";
import { ActionDispatcher } from "../src/action-dispatcher.ts";

describe("W5.8 action dispatcher", () => {
  test("dispatcher allows registered action families", () => {
    const dispatcher = new ActionDispatcher();
    dispatcher.register({
      id: "action_partners",
      family: "act_window",
      target: "res.partner",
    });
    dispatcher.register({
      id: "action_sync",
      family: "server",
      target: "ir.cron.run",
    });

    const res1 = dispatcher.dispatch("action_partners");
    const res2 = dispatcher.dispatch("action_sync");

    expect(res1.ok).toBe(true);
    expect(res1.action.family).toBe("act_window");
    expect(res2.ok).toBe(true);
    expect(res2.action.family).toBe("server");
  });

  test("unregistered action rejected", () => {
    const dispatcher = new ActionDispatcher();
    expect(() => dispatcher.dispatch("unknown_action")).toThrow(
      "ACTION_UNREGISTERED",
    );
  });
});

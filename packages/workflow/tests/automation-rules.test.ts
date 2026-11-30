import { describe, expect, it } from "bun:test";
import { evaluateAutomationRules } from "../src/automation-rules";

describe("evaluateAutomationRules", () => {
  it("executes only rules matching event and condition", () => {
    const calls: string[] = [];
    const executed = evaluateAutomationRules(
      [
        {
          id: "r-1",
          event: "order.created",
          condition: (ctx: { total: number }) => ctx.total > 100,
          action: () => calls.push("r-1"),
        },
        {
          id: "r-2",
          event: "order.created",
          condition: (ctx: { total: number }) => ctx.total > 1000,
          action: () => calls.push("r-2"),
        },
      ],
      "order.created",
      { total: 250 },
    );

    expect(executed).toEqual(["r-1"]);
    expect(calls).toEqual(["r-1"]);
  });
});

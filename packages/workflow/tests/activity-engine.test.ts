import { describe, expect, it } from "bun:test";
import { ActivityEngine } from "../src/activity-engine";

describe("ActivityEngine", () => {
  it("schedules, completes, and detects overdue activities", () => {
    const engine = new ActivityEngine();
    engine.schedule({
      id: "act-1",
      recordId: "lead-1",
      summary: "Follow up",
      assigneeId: "u-1",
      dueAt: "2026-11-29T10:00:00.000Z",
    });
    engine.schedule({
      id: "act-2",
      recordId: "lead-2",
      summary: "Send quote",
      assigneeId: "u-1",
      dueAt: "2026-11-29T10:00:00.000Z",
    });
    engine.complete("act-2");

    const overdue = engine.listOverdue("2026-11-30T00:00:00.000Z");
    expect(overdue).toHaveLength(1);
    expect(overdue[0]?.id).toBe("act-1");
  });
});

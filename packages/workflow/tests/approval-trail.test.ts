import { describe, expect, it } from "bun:test";
import { ApprovalTrail } from "../src/approval-trail";

describe("ApprovalTrail", () => {
  it("records immutable approval entries and filters by recordId", () => {
    const trail = new ApprovalTrail();
    trail.record({
      id: "apr-1",
      recordId: "po-1",
      actorId: "u-1",
      role: "manager",
      decision: "approved",
      comment: "LGTM",
      timestamp: "2026-11-30T00:00:00.000Z",
    });
    trail.record({
      id: "apr-2",
      recordId: "po-2",
      actorId: "u-2",
      role: "director",
      decision: "rejected",
      timestamp: "2026-11-30T00:01:00.000Z",
    });

    const po1 = trail.listForRecord("po-1");
    expect(po1).toHaveLength(1);
    expect(po1[0]?.decision).toBe("approved");
  });
});

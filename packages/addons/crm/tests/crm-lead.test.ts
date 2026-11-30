import { describe, expect, it } from "bun:test";
import {
  CrmLeadError,
  convertToOpportunity,
  markLeadLost,
} from "../src/crm-lead";

describe("crm-lead", () => {
  it("converts lead to opportunity and requires lost reason on lost stage", () => {
    const lead = {
      id: "ld-1",
      title: "Enterprise Deal",
      stage: "new" as const,
      expectedRevenue: 5000,
    };
    const opp = convertToOpportunity(lead);
    expect(opp.stage).toBe("opportunity");

    const lost = markLeadLost(opp, "Budget cut");
    expect(lost.stage).toBe("lost");
    expect(lost.lostReason).toBe("Budget cut");

    expect(() => markLeadLost(opp, "  ")).toThrow(CrmLeadError);
  });
});

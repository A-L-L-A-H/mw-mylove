import { describe, expect, it } from "bun:test";
import {
  ApprovalPolicyError,
  evaluateApprovalPolicy,
  isQuorumMet,
  type ApprovalRule,
} from "../src/approval-policy";

const rules: ApprovalRule[] = [
  { id: "tier1", minAmount: 1000, requiredApprovers: 1, roles: ["manager"] },
  {
    id: "tier2",
    minAmount: 10000,
    requiredApprovers: 2,
    roles: ["manager", "director"],
  },
];

describe("approval-policy", () => {
  it("selects highest matching tier and checks quorum", () => {
    const rule = evaluateApprovalPolicy(rules, 15000);
    expect(rule?.id).toBe("tier2");
    expect(isQuorumMet(rule!, ["manager"])).toBe(false);
    expect(isQuorumMet(rule!, ["manager", "director"])).toBe(true);
  });

  it("returns null below minimum threshold and throws on negative amount", () => {
    expect(evaluateApprovalPolicy(rules, 500)).toBeNull();
    expect(() => evaluateApprovalPolicy(rules, -1)).toThrow(
      ApprovalPolicyError,
    );
  });
});

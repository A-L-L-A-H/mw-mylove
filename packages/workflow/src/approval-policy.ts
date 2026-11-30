export class ApprovalPolicyError extends Error {
  readonly code: "INVALID_THRESHOLD";

  constructor(code: "INVALID_THRESHOLD", message: string) {
    super(message);
    this.name = "ApprovalPolicyError";
    this.code = code;
  }
}

export interface ApprovalRule {
  readonly id: string;
  readonly minAmount: number;
  readonly requiredApprovers: number;
  readonly roles: readonly string[];
}

export function evaluateApprovalPolicy(
  rules: readonly ApprovalRule[],
  amount: number,
): ApprovalRule | null {
  if (amount < 0) {
    throw new ApprovalPolicyError(
      "INVALID_THRESHOLD",
      "Amount cannot be negative",
    );
  }
  const matching = rules
    .filter((r) => amount >= r.minAmount)
    .sort((a, b) => b.minAmount - a.minAmount);
  return matching[0] ?? null;
}

export function isQuorumMet(
  rule: ApprovalRule,
  approverRoles: readonly string[],
): boolean {
  const eligibleCount = approverRoles.filter((role) =>
    rule.roles.includes(role),
  ).length;
  return eligibleCount >= rule.requiredApprovers;
}

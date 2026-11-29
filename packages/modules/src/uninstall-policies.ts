export type UninstallPolicyName = "preserve" | "explicit_destructive";

export interface ApprovalToken {
  readonly value: string;
  readonly moduleId: string;
}

export interface UninstallPolicyRequest {
  readonly policy: UninstallPolicyName;
  readonly moduleId: string;
  readonly approvalToken?: ApprovalToken;
  readonly totalRowsAffected: number;
}

export interface UninstallPolicyDecision {
  readonly allowed: boolean;
  readonly reason: string;
}

export interface UninstallPolicyEngine {
  evaluate(request: UninstallPolicyRequest): UninstallPolicyDecision;
}

export function createUninstallPolicyEngine(): UninstallPolicyEngine {
  return {
    evaluate(request): UninstallPolicyDecision {
      if (request.policy === "preserve") {
        return {
          allowed: true,
          reason: "preserve policy keeps business rows",
        };
      }
      const token = request.approvalToken;
      if (
        !token ||
        token.value.length === 0 ||
        token.moduleId !== request.moduleId
      ) {
        return {
          allowed: false,
          reason:
            "explicit_destructive requires an approval token for this module",
        };
      }
      return {
        allowed: true,
        reason: "explicit_destructive approved via token",
      };
    },
  };
}

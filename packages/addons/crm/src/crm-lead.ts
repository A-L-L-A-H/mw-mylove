export class CrmLeadError extends Error {
  readonly code: "LOST_REASON_REQUIRED";

  constructor(code: "LOST_REASON_REQUIRED", message: string) {
    super(message);
    this.name = "CrmLeadError";
    this.code = code;
  }
}

export type LeadStage = "new" | "qualified" | "opportunity" | "won" | "lost";

export interface CrmLead {
  readonly id: string;
  readonly title: string;
  readonly stage: LeadStage;
  readonly expectedRevenue: number;
  readonly lostReason?: string;
}

export function convertToOpportunity(lead: CrmLead): CrmLead {
  return { ...lead, stage: "opportunity" };
}

export function markLeadLost(lead: CrmLead, reason: string): CrmLead {
  if (!reason.trim()) {
    throw new CrmLeadError("LOST_REASON_REQUIRED", "Lost reason is required");
  }
  return { ...lead, stage: "lost", lostReason: reason };
}

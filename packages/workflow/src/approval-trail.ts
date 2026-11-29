export type ApprovalDecision = "approved" | "rejected";

export interface ApprovalEntry {
  readonly id: string;
  readonly recordId: string;
  readonly actorId: string;
  readonly role: string;
  readonly decision: ApprovalDecision;
  readonly comment?: string;
  readonly timestamp: string;
}

export class ApprovalTrail {
  private readonly entries: ApprovalEntry[] = [];

  record(entry: ApprovalEntry): ApprovalEntry {
    const frozen = Object.freeze({ ...entry });
    this.entries.push(frozen);
    return frozen;
  }

  listForRecord(recordId: string): readonly ApprovalEntry[] {
    return this.entries.filter((e) => e.recordId === recordId);
  }
}

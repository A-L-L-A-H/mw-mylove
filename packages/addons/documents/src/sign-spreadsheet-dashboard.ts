export type SignSpreadsheetDashboardErrorCode =
  "INVALID_SIGN_REQUEST" | "EVIDENCE_LOG_SEALED" | "REPORT_ACTION_UNAVAILABLE";

export class SignSpreadsheetDashboardError extends Error {
  readonly code: SignSpreadsheetDashboardErrorCode;

  constructor(code: SignSpreadsheetDashboardErrorCode, message: string) {
    super(message);
    this.name = "SignSpreadsheetDashboardError";
    this.code = code;
  }
}

export interface SignRequest {
  readonly id: string;
  readonly spreadsheetId: string;
  readonly signerId: string;
  readonly requestedAt: number;
  readonly status: "pending" | "signed" | "rejected";
}

export interface SignEvidence {
  readonly id: string;
  readonly signRequestId: string;
  readonly signerId: string;
  readonly signature: string;
  readonly signedAt: number;
  readonly metadata: Record<string, unknown>;
}

export interface DashboardCard {
  readonly id: string;
  readonly spreadsheetId: string;
  readonly title: string;
  readonly reportAction: () => Promise<ReportResult>;
}

export interface ReportResult {
  readonly spreadsheetId: string;
  readonly totalRequests: number;
  readonly signedCount: number;
  readonly pendingCount: number;
  readonly rejectedCount: number;
  readonly evidenceLog: readonly SignEvidence[];
}

const evidenceLog: SignEvidence[] = [];
let sealed = false;

export function appendSignEvidence(evidence: SignEvidence): void {
  if (sealed) {
    throw new SignSpreadsheetDashboardError(
      "EVIDENCE_LOG_SEALED",
      "Sign evidence log is append-only and has been sealed",
    );
  }
  if (!evidence.signature.trim()) {
    throw new SignSpreadsheetDashboardError(
      "INVALID_SIGN_REQUEST",
      "Signature cannot be empty",
    );
  }
  evidenceLog.push(evidence);
}

export function sealEvidenceLog(): void {
  sealed = true;
}

export function unsealEvidenceLog(): void {
  sealed = false;
}

export function getEvidenceLog(): readonly SignEvidence[] {
  return [...evidenceLog];
}

export function createDashboardCard(
  spreadsheetId: string,
  signRequests: readonly SignRequest[],
  evidenceLogRef: readonly SignEvidence[] = evidenceLog,
): DashboardCard {
  return {
    id: `dash-${spreadsheetId}`,
    spreadsheetId,
    title: `Sign Dashboard: ${spreadsheetId}`,
    reportAction: () => {
      const relevantEvidence = evidenceLogRef.filter((e) =>
        signRequests.some((sr) => sr.id === e.signRequestId),
      );
      return {
        spreadsheetId,
        totalRequests: signRequests.length,
        signedCount: signRequests.filter((sr) => sr.status === "signed").length,
        pendingCount: signRequests.filter((sr) => sr.status === "pending")
          .length,
        rejectedCount: signRequests.filter((sr) => sr.status === "rejected")
          .length,
        evidenceLog: relevantEvidence,
      };
    },
  };
}

export function bindReportAction(
  card: DashboardCard,
  action: (() => Promise<ReportResult>) | null,
): DashboardCard {
  if (action === null) {
    throw new SignSpreadsheetDashboardError(
      "REPORT_ACTION_UNAVAILABLE",
      "Report action cannot be null or undefined",
    );
  }
  return {
    ...card,
    reportAction: action,
  };
}

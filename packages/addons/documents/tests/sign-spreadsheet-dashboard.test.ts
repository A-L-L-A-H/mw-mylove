import { describe, expect, it, beforeEach } from "bun:test";

import {
  appendSignEvidence,
  bindReportAction,
  createDashboardCard,
  getEvidenceLog,
  sealEvidenceLog,
  unsealEvidenceLog,
  SignSpreadsheetDashboardError,
  type DashboardCard,
  type SignEvidence,
  type SignRequest,
} from "../src/sign-spreadsheet-dashboard";

const sampleSignRequests: readonly SignRequest[] = [
  { id: "sr-1", spreadsheetId: "ss-1", signerId: "user-1", requestedAt: 1000, status: "pending" },
  { id: "sr-2", spreadsheetId: "ss-1", signerId: "user-2", requestedAt: 2000, status: "signed" },
  { id: "sr-3", spreadsheetId: "ss-1", signerId: "user-3", requestedAt: 3000, status: "rejected" },
];

describe("sign-spreadsheet-dashboard", () => {
  it("appends sign evidence to log", () => {
    const evidence: SignEvidence = {
      id: "ev-1",
      signRequestId: "sr-1",
      signerId: "user-1",
      signature: "sig-abc",
      signedAt: Date.now(),
      metadata: { ip: "127.0.0.1" },
    };
    appendSignEvidence(evidence);

    const log = getEvidenceLog();
    expect(log.length).toBeGreaterThanOrEqual(1);
    expect(log.some((e) => e.id === "ev-1")).toBeTrue();
  });

  it("rejects empty signature", () => {
    const evidence: SignEvidence = {
      id: "ev-2",
      signRequestId: "sr-1",
      signerId: "user-1",
      signature: "",
      signedAt: Date.now(),
      metadata: {},
    };
    expect(() => appendSignEvidence(evidence)).toThrow(
      SignSpreadsheetDashboardError,
    );
  });

  it("evidence log is append-only after seal", () => {
    sealEvidenceLog();
    const evidence: SignEvidence = {
      id: "ev-3",
      signRequestId: "sr-1",
      signerId: "user-1",
      signature: "sig-xyz",
      signedAt: Date.now(),
      metadata: {},
    };
    expect(() => appendSignEvidence(evidence)).toThrow(
      SignSpreadsheetDashboardError,
    );
  });

  it("creates dashboard card with report action", () => {
    const card = createDashboardCard("ss-1", sampleSignRequests);

    expect(card.id).toBe("dash-ss-1");
    expect(card.spreadsheetId).toBe("ss-1");
    expect(card.title).toBe("Sign Dashboard: ss-1");
    expect(typeof card.reportAction).toBe("function");
  });

  it("dashboard report action returns correct counts", async () => {
    const card = createDashboardCard("ss-1", sampleSignRequests);
    const report = await card.reportAction();

    expect(report.spreadsheetId).toBe("ss-1");
    expect(report.totalRequests).toBe(3);
    expect(report.signedCount).toBe(1);
    expect(report.pendingCount).toBe(1);
    expect(report.rejectedCount).toBe(1);
  });

  it("bindReportAction replaces report action", () => {
    const card = createDashboardCard("ss-1", sampleSignRequests);
    const customAction = async () => ({
      spreadsheetId: "ss-1",
      totalRequests: 99,
      signedCount: 0,
      pendingCount: 0,
      rejectedCount: 0,
      evidenceLog: [],
    });

    const bound = bindReportAction(card, customAction);
    expect(bound.reportAction).toBe(customAction);
  });

  it("rejects null report action", () => {
    const card = createDashboardCard("ss-1", sampleSignRequests);
    expect(() => bindReportAction(card, null as unknown as () => Promise<unknown>)).toThrow(
      SignSpreadsheetDashboardError,
    );
  });

  it("evidence log includes relevant evidence for spreadsheet", async () => {
    unsealEvidenceLog();
    const evidence: SignEvidence = {
      id: "ev-4",
      signRequestId: "sr-1",
      signerId: "user-1",
      signature: "sig-test",
      signedAt: Date.now(),
      metadata: {},
    };
    appendSignEvidence(evidence);

    const card = createDashboardCard("ss-1", sampleSignRequests);
    const report = await card.reportAction();

    expect(report.evidenceLog.some((e) => e.id === "ev-4")).toBeTrue();
  });
});
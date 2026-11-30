import { describe, expect, it } from "bun:test";
import {
  applyQrisCallback,
  createQrisReconciliation,
  type QrisCallback,
  type QrisExpiryPolicy,
  type QrisReconciliationState,
} from "../src/qris-reconciliation";

const paid: QrisCallback = {
  kind: "qris.callback",
  providerTransactionId: "TRX-0001",
  orderId: "ORDER-2024-0001",
  status: "paid",
  amount: 125000,
  currency: "IDR",
  qrIssuedAt: "2024-06-01T10:00:00Z",
  receivedAt: "2024-06-01T10:00:00Z",
};

const expiryPolicy: QrisExpiryPolicy = {
  kind: "qris.expiry.policy",
  effectiveFrom: "2024-01-01",
  effectiveTo: "2024-12-31",
  durationMinutes: 30,
};

describe("qris reconciliation", () => {
  it("deduplicates duplicate callbacks by provider transaction id", () => {
    const first = applyQrisCallback(
      createQrisReconciliation(),
      paid,
      expiryPolicy,
    );
    const second = applyQrisCallback(first, paid, expiryPolicy);

    expect(second).toBe(first);
    expect(second.records).toHaveLength(1);
    expect(second.records[0]!.status).toBe("paid");
  });

  it("sets an explicit expired state from provider policy and timestamp", () => {
    const state: QrisReconciliationState = createQrisReconciliation();
    const expired = applyQrisCallback(
      state,
      {
        ...paid,
        status: "pending",
        qrIssuedAt: "2024-06-01T10:00:00Z",
        receivedAt: "2024-06-01T10:31:00Z",
      },
      expiryPolicy,
    );

    expect(expired.records[0]!.status).toBe("expired");
    expect(expired.records[0]!.expiredAt).toBe("2024-06-01T10:30:00Z");
    expect(state.records).toHaveLength(0);
  });

  it("keeps pending state before expiry", () => {
    const next = applyQrisCallback(
      createQrisReconciliation(),
      {
        ...paid,
        status: "pending",
        qrIssuedAt: "2024-06-01T10:00:00Z",
        receivedAt: "2024-06-01T10:29:59Z",
      },
      expiryPolicy,
    );

    expect(next.records[0]!.status).toBe("pending");
    expect(next.records[0]!.expiredAt).toBeUndefined();
  });

  it("rejects callbacks outside the effective-dated expiry policy", () => {
    expect(() =>
      applyQrisCallback(
        createQrisReconciliation(),
        { ...paid, receivedAt: "2025-01-01T00:00:00Z" },
        expiryPolicy,
      ),
    ).toThrow("QRIS_EXPIRY_POLICY_EFFECTIVE_PERIOD");
  });

  it("rejects a missing effective-to date on the expiry policy", () => {
    expect(() =>
      applyQrisCallback(createQrisReconciliation(), paid, {
        ...expiryPolicy,
        effectiveTo: null,
      }),
    ).toThrow("QRIS_EXPIRY_POLICY_EFFECTIVE_TO_REQUIRED");
  });

  it("rejects conflicting callback payloads for the same transaction", () => {
    const first = applyQrisCallback(
      createQrisReconciliation(),
      paid,
      expiryPolicy,
    );

    expect(() =>
      applyQrisCallback(first, { ...paid, amount: 999 }, expiryPolicy),
    ).toThrow("QRIS_CALLBACK_CONFLICT");
  });

  it("sets an explicit failed state", () => {
    const next = applyQrisCallback(
      createQrisReconciliation(),
      { ...paid, status: "failed" },
      expiryPolicy,
    );

    expect(next.records[0]!.status).toBe("failed");
  });
});

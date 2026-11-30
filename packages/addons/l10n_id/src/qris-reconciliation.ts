export type QrisCallbackStatus = "paid" | "pending" | "failed";

export type QrisReconciledStatus = QrisCallbackStatus | "expired";

export interface QrisCallback {
  readonly kind: "qris.callback";
  readonly providerTransactionId: string;
  readonly orderId: string;
  readonly status: QrisCallbackStatus;
  readonly amount: number;
  readonly currency: string;
  readonly qrIssuedAt: string;
  readonly receivedAt: string;
}

export interface QrisExpiryPolicy {
  readonly kind: "qris.expiry.policy";
  readonly effectiveFrom: string;
  readonly effectiveTo: string | null;
  readonly durationMinutes: number;
}

export interface QrisReconciliationRecord {
  readonly kind: "qris.reconciliation.record";
  readonly providerTransactionId: string;
  readonly orderId: string;
  readonly status: QrisReconciledStatus;
  readonly amount: number;
  readonly currency: string;
  readonly qrIssuedAt: string;
  readonly receivedAt: string;
  readonly expiredAt?: string;
}

export interface QrisReconciliationState {
  readonly kind: "qris.reconciliation.state";
  readonly records: readonly QrisReconciliationRecord[];
}

function assertIsoDate(value: string, code: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`${code}: '${value}'`);
  }
}

function assertPolicy(policy: QrisExpiryPolicy, receivedAt: string): void {
  if (policy.effectiveTo === null) {
    throw new Error("QRIS_EXPIRY_POLICY_EFFECTIVE_TO_REQUIRED");
  }
  assertIsoDate(
    policy.effectiveFrom,
    "QRIS_EXPIRY_POLICY_EFFECTIVE_FROM_INVALID",
  );
  assertIsoDate(policy.effectiveTo, "QRIS_EXPIRY_POLICY_EFFECTIVE_TO_INVALID");
  const timestamp = Date.parse(receivedAt);
  if (!Number.isFinite(timestamp)) {
    throw new TypeError(`QRIS_CALLBACK_RECEIVED_AT_INVALID: '${receivedAt}'`);
  }
  const date = receivedAt.slice(0, 10);
  if (date < policy.effectiveFrom || date > policy.effectiveTo) {
    throw new Error("QRIS_EXPIRY_POLICY_EFFECTIVE_PERIOD");
  }
}

function fingerprint(callback: QrisCallback): string {
  return [
    callback.providerTransactionId,
    callback.orderId,
    callback.status,
    String(callback.amount),
    callback.currency,
    callback.qrIssuedAt,
    callback.receivedAt,
  ].join("|");
}

function callbackFingerprints(record: QrisReconciliationRecord): string {
  return [
    record.providerTransactionId,
    record.orderId,
    record.status === "expired" ? "pending" : record.status,
    String(record.amount),
    record.currency,
    record.qrIssuedAt,
    record.receivedAt,
  ].join("|");
}

function resolveStatus(
  callback: QrisCallback,
  policy: QrisExpiryPolicy,
): { readonly status: QrisReconciledStatus; readonly expiredAt?: string } {
  if (callback.status !== "pending") {
    return { status: callback.status };
  }
  const expiresAtMs =
    Date.parse(callback.qrIssuedAt) + policy.durationMinutes * 60_000;
  if (Date.parse(callback.receivedAt) < expiresAtMs) {
    return { status: "pending" };
  }
  return {
    status: "expired",
    expiredAt: new Date(expiresAtMs).toISOString().replace(".000Z", "Z"),
  };
}

function freezeRecord(
  record: QrisReconciliationRecord,
): QrisReconciliationRecord {
  return Object.freeze(record);
}

export function createQrisReconciliation(): QrisReconciliationState {
  return Object.freeze({ kind: "qris.reconciliation.state", records: [] });
}

export function applyQrisCallback(
  state: QrisReconciliationState,
  callback: QrisCallback,
  policy: QrisExpiryPolicy,
): QrisReconciliationState {
  assertPolicy(policy, callback.receivedAt);
  const index = state.records.findIndex(
    (row) => row.providerTransactionId === callback.providerTransactionId,
  );
  if (index !== -1) {
    const current = state.records[index];
    if (
      current !== undefined &&
      callbackFingerprints(current) === fingerprint(callback)
    ) {
      return state;
    }
    throw new Error("QRIS_CALLBACK_CONFLICT");
  }
  const resolved = resolveStatus(callback, policy);
  const record: QrisReconciliationRecord = freezeRecord({
    kind: "qris.reconciliation.record",
    providerTransactionId: callback.providerTransactionId,
    orderId: callback.orderId,
    status: resolved.status,
    amount: callback.amount,
    currency: callback.currency,
    qrIssuedAt: callback.qrIssuedAt,
    receivedAt: callback.receivedAt,
    ...(resolved.expiredAt === undefined
      ? {}
      : { expiredAt: resolved.expiredAt }),
  });
  return Object.freeze({
    kind: "qris.reconciliation.state",
    records: Object.freeze([...state.records, record]),
  });
}

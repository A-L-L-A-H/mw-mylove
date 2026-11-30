export interface PaymentIntent {
  readonly id: string;
  readonly orderId: string;
  readonly provider: string;
  readonly providerReference: string;
  readonly amount: number;
  readonly state: "pending" | "finalized";
}

export interface FinalizedPayment {
  readonly kind: "pos.payment.finalized";
  readonly intentId: string;
  readonly providerReference: string;
  readonly amount: number;
}

export interface OfflinePayment {
  readonly deviceId: string;
  readonly sequence: number;
  readonly intent: PaymentIntent;
}

export interface QueuedPayment {
  readonly kind: "pos.payment.queued";
  readonly deviceId: string;
  readonly sequence: number;
  readonly intentId: string;
}

function toCents(value: number): number {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`POS_PAY_AMOUNT_INVALID: '${String(value)}'`);
  }
  return Math.round(value * 100);
}

/** Finalization is idempotent on the provider reference. */
export function finalizePayment(intent: PaymentIntent): FinalizedPayment {
  if (intent.providerReference.trim().length === 0) {
    throw new Error(`POS_PROVIDER_REF_REQUIRED: '${intent.id}'`);
  }
  if (intent.state === "finalized") {
    throw new Error(`POS_PAYMENT_ALREADY_FINALIZED: '${intent.id}'`);
  }
  toCents(intent.amount);
  return {
    kind: "pos.payment.finalized",
    intentId: intent.id,
    providerReference: intent.providerReference,
    amount: intent.amount,
  };
}

/** Offline queue deduplicates by (deviceId, sequence); a repeated sequence
 * with a different intent is rejected instead of silently dropped. */
export function enqueueOfflinePayment(
  queue: readonly OfflinePayment[],
  incoming: OfflinePayment,
): QueuedPayment {
  if (!Number.isInteger(incoming.sequence) || incoming.sequence <= 0) {
    throw new Error(
      `POS_SEQUENCE_INVALID: '${incoming.deviceId}' ` +
        `sequence ${String(incoming.sequence)}`,
    );
  }
  const existing = queue.find(
    (item) =>
      item.deviceId === incoming.deviceId &&
      item.sequence === incoming.sequence,
  );
  if (existing !== undefined) {
    if (existing.intent.id !== incoming.intent.id) {
      throw new Error(
        `POS_SEQUENCE_CONFLICT: '${incoming.deviceId}' sequence ` +
          `${String(incoming.sequence)} already used by ` +
          `'${existing.intent.id}'`,
      );
    }
    return {
      kind: "pos.payment.queued",
      deviceId: incoming.deviceId,
      sequence: incoming.sequence,
      intentId: incoming.intent.id,
    };
  }
  toCents(incoming.intent.amount);
  return {
    kind: "pos.payment.queued",
    deviceId: incoming.deviceId,
    sequence: incoming.sequence,
    intentId: incoming.intent.id,
  };
}

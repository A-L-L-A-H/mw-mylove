import { describe, expect, it } from "bun:test";
import {
  enqueueOfflinePayment,
  finalizePayment,
  type OfflinePayment,
  type PaymentIntent,
} from "../src/pos-order-payment";

const intent: PaymentIntent = {
  id: "PAY-1",
  orderId: "ORDER-1",
  provider: "CARD",
  providerReference: "PROV-REF-1",
  amount: 45.75,
  state: "pending",
};

const queued: OfflinePayment = {
  deviceId: "DEVICE-1",
  sequence: 7,
  intent,
};

describe("POS order payment", () => {
  it("payment finalizes against provider reference", () => {
    const finalized = finalizePayment(intent);

    expect(finalized.kind).toBe("pos.payment.finalized");
    expect(finalized.intentId).toBe("PAY-1");
    expect(finalized.providerReference).toBe("PROV-REF-1");
    expect(finalized.amount).toBe(45.75);
  });

  it("offline queue dedups device sequence", () => {
    const first = enqueueOfflinePayment([], queued);
    const duplicate = enqueueOfflinePayment([queued], {
      ...queued,
      intent: { ...intent },
    });

    expect(first.intentId).toBe("PAY-1");
    expect(duplicate.kind).toBe("pos.payment.queued");
    expect(duplicate.sequence).toBe(7);
    expect(duplicate.intentId).toBe("PAY-1");
  });

  it("rejects sequence conflicts and invalid amounts", () => {
    expect(() =>
      enqueueOfflinePayment([queued], {
        ...queued,
        intent: { ...intent, id: "PAY-2" },
      }),
    ).toThrow("POS_SEQUENCE_CONFLICT");

    expect(() => enqueueOfflinePayment([], { ...queued, sequence: 0 })).toThrow(
      "POS_SEQUENCE_INVALID",
    );

    expect(() =>
      finalizePayment({ ...intent, providerReference: "  " }),
    ).toThrow("POS_PROVIDER_REF_REQUIRED");

    expect(() => finalizePayment({ ...intent, state: "finalized" })).toThrow(
      "POS_PAYMENT_ALREADY_FINALIZED",
    );
  });
});

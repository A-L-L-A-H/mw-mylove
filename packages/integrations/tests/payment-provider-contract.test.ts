import { describe, expect, it } from "bun:test";
import {
  createPaymentProviderContract,
  type PaymentProviderMetadata,
  type PaymentRequest,
} from "../src/payment-provider-contract";

const metadata: PaymentProviderMetadata = {
  provider: "midtrans",
  regions: ["id", "sg"],
};

const request: PaymentRequest = {
  kind: "payment.request",
  providerReference: "pay-123",
  amount: 250_000,
  currency: "IDR",
};

describe("payment provider contract", () => {
  it("declares confirm capture and refund operations", () => {
    const contract = createPaymentProviderContract(metadata);
    expect(typeof contract.confirm).toBe("function");
    expect(typeof contract.capture).toBe("function");
    expect(typeof contract.refund).toBe("function");
  });

  it("confirm returns an authorized result", () => {
    const contract = createPaymentProviderContract(metadata);
    const result = contract.confirm(request);
    expect(result.action).toBe("confirm");
    expect(result.status).toBe("authorized");
    expect(result.providerReference).toBe("pay-123");
  });

  it("capture returns a captured result", () => {
    const contract = createPaymentProviderContract(metadata);
    expect(contract.capture(request).status).toBe("captured");
  });

  it("refund returns a refunded result", () => {
    const contract = createPaymentProviderContract(metadata);
    expect(contract.refund(request).status).toBe("refunded");
  });

  it("lists the operating region in provider metadata", () => {
    const contract = createPaymentProviderContract(metadata);
    expect(contract.metadata.regions).toEqual(["id", "sg"]);
  });

  it("rejects a provider with no region metadata", () => {
    expect(() =>
      createPaymentProviderContract({ provider: "x", regions: [] }),
    ).toThrow("PAYMENT_PROVIDER_REGIONS_REQUIRED");
  });
});

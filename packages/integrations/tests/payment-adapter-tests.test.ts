import { describe, expect, it } from "bun:test";
import {
  createSandboxPaymentClient,
  type PaymentCredentialVault,
  type SandboxPaymentConfig,
} from "../src/payment-adapter-tests";
import type { PaymentRequest } from "../src/payment-provider-contract";

const config: SandboxPaymentConfig = {
  kind: "sandbox.payment.config",
  credentialKey: "sandbox.secret",
};

const vault: PaymentCredentialVault = {
  kind: "payment.credential.vault",
  read: () => "sk-sandbox",
};

const confirmed: PaymentRequest = {
  kind: "payment.request",
  providerReference: "confirmed:pay-1",
  amount: 100_000,
  currency: "IDR",
};

describe("payment adapter tests", () => {
  it("sandbox confirm returns a captured state", () => {
    const client = createSandboxPaymentClient(config, vault);
    const result = client.confirm(confirmed);
    expect(result.status).toBe("captured");
    expect(result.action).toBe("confirm");
  });

  it("a frontend callback alone does not finalize the payment", () => {
    const client = createSandboxPaymentClient(config, vault);
    const callbackOnly: PaymentRequest = {
      ...confirmed,
      providerReference: "cb:pay-1",
    };
    expect(() => client.confirm(callbackOnly)).toThrow(
      "PAYMENT_CALLBACK_NOT_FINALIZED",
    );
  });

  it("rejects confirm when the vault credential is missing", () => {
    const emptyVault: PaymentCredentialVault = {
      kind: "payment.credential.vault",
      read: () => undefined,
    };
    const client = createSandboxPaymentClient(config, emptyVault);
    expect(() => client.confirm(confirmed)).toThrow(
      "PAYMENT_VAULT_CREDENTIAL_MISSING",
    );
  });

  it("capture returns a captured state", () => {
    const client = createSandboxPaymentClient(config, vault);
    expect(client.capture(confirmed).status).toBe("captured");
  });

  it("refund returns a refunded state", () => {
    const client = createSandboxPaymentClient(config, vault);
    expect(client.refund(confirmed).status).toBe("refunded");
  });
});

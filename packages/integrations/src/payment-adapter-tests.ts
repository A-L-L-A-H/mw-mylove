import type {
  PaymentRequest,
  PaymentResult,
} from "./payment-provider-contract";

export interface SandboxPaymentClient {
  readonly kind: "sandbox.payment.client";
  readonly confirm: (request: PaymentRequest) => PaymentResult;
  readonly capture: (request: PaymentRequest) => PaymentResult;
  readonly refund: (request: PaymentRequest) => PaymentResult;
}

export interface SandboxPaymentConfig {
  readonly kind: "sandbox.payment.config";
  readonly credentialKey: string;
}

export interface PaymentCredentialVault {
  readonly kind: "payment.credential.vault";
  readonly read: (credentialKey: string) => string | undefined;
}

function freezeResult(
  request: PaymentRequest,
  action: "confirm" | "capture" | "refund",
  status: PaymentResult["status"],
): PaymentResult {
  return Object.freeze({
    kind: "payment.result",
    providerReference: request.providerReference,
    action,
    status,
    amount: request.amount,
    currency: request.currency,
  });
}

function capturePayment(request: PaymentRequest): PaymentResult {
  return freezeResult(request, "capture", "captured");
}

function refundPayment(request: PaymentRequest): PaymentResult {
  return freezeResult(request, "refund", "refunded");
}

/**
 * Build a sandbox payment client whose confirm operation returns a captured
 * state only when the caller confirms through the server path. A raw callback
 * reference alone does not finalize the payment.
 */
export function createSandboxPaymentClient(
  config: SandboxPaymentConfig,
  vault: PaymentCredentialVault,
): SandboxPaymentClient {
  const confirm = (request: PaymentRequest): PaymentResult => {
    if (vault.read(config.credentialKey) === undefined) {
      throw new Error("PAYMENT_VAULT_CREDENTIAL_MISSING");
    }
    if (!request.providerReference.startsWith("confirmed:")) {
      throw new Error("PAYMENT_CALLBACK_NOT_FINALIZED");
    }
    return freezeResult(request, "confirm", "captured");
  };
  return Object.freeze({
    kind: "sandbox.payment.client",
    confirm,
    capture: capturePayment,
    refund: refundPayment,
  });
}

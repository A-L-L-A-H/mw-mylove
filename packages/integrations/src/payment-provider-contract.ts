export type PaymentAction = "confirm" | "capture" | "refund";

export type PaymentStatus = "authorized" | "captured" | "refunded";

export type PaymentRegion =
  "id" | "sg" | "my" | "th" | "vn" | "ph" | "in" | "us" | "eu";

export interface PaymentProviderMetadata {
  readonly provider: string;
  readonly regions: readonly PaymentRegion[];
}

export interface PaymentRequest {
  readonly kind: "payment.request";
  readonly providerReference: string;
  readonly amount: number;
  readonly currency: string;
}

export interface PaymentResult {
  readonly kind: "payment.result";
  readonly providerReference: string;
  readonly action: PaymentAction;
  readonly status: PaymentStatus;
  readonly amount: number;
  readonly currency: string;
}

export interface PaymentProviderContract {
  readonly kind: "payment.provider.contract";
  readonly metadata: PaymentProviderMetadata;
  readonly confirm: (request: PaymentRequest) => PaymentResult;
  readonly capture: (request: PaymentRequest) => PaymentResult;
  readonly refund: (request: PaymentRequest) => PaymentResult;
}

function freezeResult(
  request: PaymentRequest,
  action: PaymentAction,
  status: PaymentStatus,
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

/**
 * Build a payment provider contract that declares the confirm, capture and
 * refund operations plus region metadata.
 */
export function createPaymentProviderContract(
  metadata: PaymentProviderMetadata,
): PaymentProviderContract {
  if (metadata.regions.length === 0) {
    throw new Error("PAYMENT_PROVIDER_REGIONS_REQUIRED");
  }
  return Object.freeze({
    kind: "payment.provider.contract",
    metadata: Object.freeze({
      provider: metadata.provider,
      regions: Object.freeze([...metadata.regions]),
    }),
    confirm: (request: PaymentRequest) =>
      freezeResult(request, "confirm", "authorized"),
    capture: (request: PaymentRequest) =>
      freezeResult(request, "capture", "captured"),
    refund: (request: PaymentRequest) =>
      freezeResult(request, "refund", "refunded"),
  });
}

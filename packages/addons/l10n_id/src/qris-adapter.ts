export type QrisSchemaVersion = "2024.1";

export interface QrisConfig {
  readonly kind: "qris.config";
  readonly provider: string;
  readonly merchantId: string;
  readonly credentialKey: string;
  readonly schemaVersion: QrisSchemaVersion;
  readonly effectiveFrom: string;
  readonly effectiveTo: string | null;
}

export interface QrisPaymentRequest {
  readonly kind: "qris.payment.request";
  readonly orderId: string;
  readonly providerReference: string;
  readonly amount: number;
  readonly currency: string;
}

export interface QrisCredentialVault {
  readonly kind: "qris.credential.vault";
  readonly read: (credentialKey: string) => string | undefined;
}

export interface QrisPaymentPayload {
  readonly kind: "qris.payment.payload";
  readonly provider: string;
  readonly merchantId: string;
  readonly orderId: string;
  readonly providerReference: string;
  readonly amount: number;
  readonly currency: string;
  readonly schemaVersion: QrisSchemaVersion;
  readonly qrContent: string;
  readonly authorization: {
    readonly source: "vault";
    readonly key: string;
  };
}

function assertIsoDate(value: string, code: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`${code}: '${value}'`);
  }
}

function assertConfigPeriod(config: QrisConfig): void {
  if (config.effectiveTo === null) {
    throw new Error("QRIS_CONFIG_EFFECTIVE_TO_REQUIRED");
  }
  assertIsoDate(config.effectiveFrom, "QRIS_CONFIG_EFFECTIVE_FROM_INVALID");
  assertIsoDate(config.effectiveTo, "QRIS_CONFIG_EFFECTIVE_TO_INVALID");
  if (config.effectiveFrom >= config.effectiveTo) {
    throw new Error("QRIS_CONFIG_EFFECTIVE_ORDER");
  }
}

export function createQrisCredentialVault(
  readCredential: (credentialKey: string) => string | undefined,
): QrisCredentialVault {
  return Object.freeze({
    kind: "qris.credential.vault",
    read: readCredential,
  });
}

export function buildQrisPaymentPayload(
  request: QrisPaymentRequest,
  config: QrisConfig,
  vault: QrisCredentialVault,
): QrisPaymentPayload {
  assertConfigPeriod(config);
  const credential = vault.read(config.credentialKey);
  if (credential === undefined) {
    throw new Error("QRIS_VAULT_CREDENTIAL_MISSING");
  }
  return {
    kind: "qris.payment.payload",
    provider: config.provider,
    merchantId: config.merchantId,
    orderId: request.orderId,
    providerReference: request.providerReference,
    amount: request.amount,
    currency: request.currency,
    schemaVersion: config.schemaVersion,
    qrContent: [
      `PROVIDER:${config.provider}`,
      `MERCHANT:${config.merchantId}`,
      `ORDER:${request.orderId}`,
      `REF:${request.providerReference}`,
      `AMOUNT:${String(request.amount)}`,
      `CURRENCY:${request.currency}`,
    ].join("|"),
    authorization: {
      source: "vault",
      key: config.credentialKey,
    },
  };
}

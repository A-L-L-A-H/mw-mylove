import type { CarrierContract, ShipmentRequest } from "./carrier-contract";

export interface CarrierTestConfig {
  readonly kind: "carrier.test.config";
  readonly carrier: string;
  readonly vaultCredentialKey: string;
}

export interface CarrierCredentialVault {
  readonly kind: "carrier.credential.vault";
  readonly read: (credentialKey: string) => string | undefined;
}

export interface CarrierRateSnapshot {
  readonly kind: "carrier.rate.snapshot";
  readonly providerReference: string;
  readonly amount: number;
  readonly currency: string;
}

export interface CarrierLabelSnapshot {
  readonly kind: "carrier.label.snapshot";
  readonly providerReference: string;
  readonly trackingNumber: string;
}

/**
 * Build a test harness that snapshots carrier rate and label responses for a
 * configured provider. The provider credential is read from the vault and
 * never stored in the snapshot.
 */
export function createCarrierTestHarness(
  contract: CarrierContract,
  config: CarrierTestConfig,
  vault: CarrierCredentialVault,
) {
  if (vault.read(config.vaultCredentialKey) === undefined) {
    throw new Error("CARRIER_VAULT_CREDENTIAL_MISSING");
  }
  const rate = (request: ShipmentRequest): CarrierRateSnapshot => {
    const quote = contract.rate(request);
    return Object.freeze({
      kind: "carrier.rate.snapshot",
      providerReference: `${quote.carrier}:${request.serviceLevel}`,
      amount: quote.amount,
      currency: quote.currency,
    });
  };
  const label = (request: ShipmentRequest): CarrierLabelSnapshot => {
    const generated = contract.label(request);
    return Object.freeze({
      kind: "carrier.label.snapshot",
      providerReference: generated.trackingNumber,
      trackingNumber: generated.trackingNumber,
    });
  };
  return Object.freeze({ kind: "carrier.test.harness", rate, label });
}

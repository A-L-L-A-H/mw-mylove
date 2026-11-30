import { describe, expect, it } from "bun:test";
import {
  createCarrierContract,
  type ShipmentRequest,
} from "../src/carrier-contract";
import {
  createCarrierTestHarness,
  type CarrierCredentialVault,
  type CarrierTestConfig,
} from "../src/carrier-adapter-tests";

const config: CarrierTestConfig = {
  kind: "carrier.test.config",
  carrier: "jne",
  vaultCredentialKey: "carrier.jne.secret",
};

const vault: CarrierCredentialVault = {
  kind: "carrier.credential.vault",
  read: () => "api-secret",
};

const shipment: ShipmentRequest = {
  kind: "carrier.shipment.request",
  originPostal: "10110",
  destinationPostal: "40111",
  weightGrams: 1500,
  serviceLevel: "express",
};

const harness = createCarrierTestHarness(
  createCarrierContract(config.carrier),
  config,
  vault,
);

describe("carrier adapter tests", () => {
  it("rate request returns an amount", () => {
    const snapshot = harness.rate(shipment);
    expect(snapshot.amount).toBe(40_000);
    expect(snapshot.currency).toBe("IDR");
  });

  it("label response stores the provider reference", () => {
    const snapshot = harness.label(shipment);
    expect(snapshot.providerReference).toBe("JNE-10110-40111");
    expect(snapshot.trackingNumber).toBe(snapshot.providerReference);
  });

  it("rejects a missing carrier credential", () => {
    const emptyVault: CarrierCredentialVault = {
      kind: "carrier.credential.vault",
      read: () => undefined,
    };
    expect(() =>
      createCarrierTestHarness(
        createCarrierContract("jne"),
        config,
        emptyVault,
      ),
    ).toThrow("CARRIER_VAULT_CREDENTIAL_MISSING");
  });
});

import { describe, expect, it } from "bun:test";
import {
  buildQrisPaymentPayload,
  createQrisCredentialVault,
  type QrisConfig,
  type QrisCredentialVault,
  type QrisPaymentRequest,
  type QrisSchemaVersion,
} from "../src/qris-adapter";

const credential = "vault-only-token";

const config: QrisConfig = {
  kind: "qris.config",
  provider: "QRIS-PROVIDER",
  merchantId: "ID1024",
  credentialKey: "qris-provider-token",
  schemaVersion: "2024.1",
  effectiveFrom: "2024-01-01",
  effectiveTo: "2024-12-31",
};

const request: QrisPaymentRequest = {
  kind: "qris.payment.request",
  orderId: "ORDER-2024-0001",
  providerReference: "QRIS-REF-0001",
  amount: 125000,
  currency: "IDR",
};

function createVault(): { vault: QrisCredentialVault; reads: string[] } {
  const reads: string[] = [];
  const secrets = new Map<string, string>([[config.credentialKey, credential]]);
  const vault = createQrisCredentialVault((key) => {
    reads.push(key);
    return secrets.get(key);
  });
  return { vault, reads };
}

describe("qris adapter", () => {
  it("carries provider reference and reads the credential from the vault", () => {
    const { vault, reads } = createVault();

    const payload = buildQrisPaymentPayload(request, config, vault);

    expect(payload.kind).toBe("qris.payment.payload");
    expect(payload.providerReference).toBe(request.providerReference);
    expect(payload.qrContent).toContain(`REF:${request.providerReference}`);
    expect(payload.authorization).toEqual({
      source: "vault",
      key: config.credentialKey,
    });
    expect(reads).toEqual([config.credentialKey]);
    expect(JSON.stringify(payload)).not.toContain(credential);
  });

  it("does not expose a credential in the exported config shape", () => {
    expect(Object.keys(config)).not.toContain("credential");
    expect(Object.keys(config)).not.toContain("secret");
    expect(config.credentialKey).toBe("qris-provider-token");
  });

  it("rejects a missing vault credential", () => {
    const emptyVault = createQrisCredentialVault(() => undefined);

    expect(() => buildQrisPaymentPayload(request, config, emptyVault)).toThrow(
      "QRIS_VAULT_CREDENTIAL_MISSING",
    );
  });

  it("requires effective-date ownership for the QR schema", () => {
    const { vault } = createVault();

    expect(() =>
      buildQrisPaymentPayload(request, { ...config, effectiveTo: null }, vault),
    ).toThrow("QRIS_CONFIG_EFFECTIVE_TO_REQUIRED");
  });

  it("rejects an invalid schema effective period", () => {
    const { vault } = createVault();

    expect(() =>
      buildQrisPaymentPayload(
        request,
        { ...config, effectiveFrom: "2025-01-01" },
        vault,
      ),
    ).toThrow("QRIS_CONFIG_EFFECTIVE_ORDER");
  });

  it("exposes the effective-dated schema version type", () => {
    const version: QrisSchemaVersion = "2024.1";
    expect(version).toBe(config.schemaVersion);
  });
});

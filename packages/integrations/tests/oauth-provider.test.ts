import { describe, expect, it } from "bun:test";
import {
  exchangeToken,
  refreshToken,
  type OAuthConfig,
  type OAuthCredentialVault,
  type OAuthProviderContract,
  type OAuthToken,
} from "../src/oauth-provider";

const contract: OAuthProviderContract = {
  kind: "oauth.provider.contract",
  provider: "google",
  tokenEndpoint: "https://oauth2.googleapis.com/token",
  effectiveFrom: "2024-01-01",
  effectiveTo: "2027-01-01",
};

const config: OAuthConfig = {
  kind: "oauth.config",
  provider: "google",
  clientId: "client-id",
  credentialKey: "oauth.google.secret",
};

const vault: OAuthCredentialVault = {
  kind: "oauth.credential.vault",
  read: () => "client-secret",
};

const request = {
  kind: "oauth.token.request",
  code: "authorization-code",
  redirectUri: "https://app/cb",
} as const;

describe("oauth provider adapter", () => {
  it("exchanges a code for a token using the provider contract", () => {
    const token = exchangeToken(
      request,
      contract,
      config,
      vault,
      Date.parse("2026-01-01T00:00:00Z"),
    );
    expect(token.kind).toBe("oauth.token");
    expect(token.accessToken).toBe("at:authorization-code");
    expect(token.refreshToken).toBe("rt:exchange");
    expect(token.expiresAt > "2026-01-01T00:00:00Z").toBe(true);
  });

  it("fails token exchange when the vault has no client secret", () => {
    const emptyVault: OAuthCredentialVault = {
      kind: "oauth.credential.vault",
      read: () => undefined,
    };
    expect(() =>
      exchangeToken(request, contract, config, emptyVault, Date.now()),
    ).toThrow("OAUTH_VAULT_CLIENT_SECRET_MISSING");
  });

  it("does not refresh a token that has not yet expired", () => {
    const active: OAuthToken = {
      kind: "oauth.token",
      accessToken: "at:active",
      refreshToken: "rt:active",
      expiresAt: new Date(Date.now() + 3600_000).toISOString(),
    };
    const result = refreshToken(active, contract, config, vault, Date.now());
    expect(result).toBe(active);
  });

  it("refreshes an expired token exactly once", () => {
    const expired: OAuthToken = {
      kind: "oauth.token",
      accessToken: "at:expired",
      refreshToken: "rt:expired",
      expiresAt: new Date(Date.now() - 3600_000).toISOString(),
    };
    const result = refreshToken(expired, contract, config, vault, Date.now());
    expect(result.accessToken).toBe("at:refreshed:at:expired");
  });

  it("fails refresh with a typed error when the provider rejects", () => {
    const expired: OAuthToken = {
      kind: "oauth.token",
      accessToken: "at:expired",
      refreshToken: "rt:expired",
      expiresAt: new Date(Date.now() - 3600_000).toISOString(),
    };
    const revokedVault: OAuthCredentialVault = {
      kind: "oauth.credential.vault",
      read: () => "revoked:secret",
    };
    expect(() =>
      refreshToken(expired, contract, config, revokedVault, Date.now()),
    ).toThrow("OAUTH_TOKEN_REFRESH_FAILED");
  });
});

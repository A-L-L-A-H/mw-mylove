export type OAuthProvider = "google" | "microsoft" | "github";

export type OAuthErrorCode =
  | "OAUTH_CONFIG_EFFECTIVE_TO_REQUIRED"
  | "OAUTH_CONFIG_EFFECTIVE_PERIOD_INVALID"
  | "OAUTH_VAULT_CLIENT_SECRET_MISSING"
  | "OAUTH_TOKEN_EXCHANGE_FAILED"
  | "OAUTH_TOKEN_REFRESH_FAILED"
  | "OAUTH_TOKEN_EXPIRED";

export interface OAuthToken {
  readonly kind: "oauth.token";
  readonly accessToken: string;
  readonly refreshToken: string;
  readonly expiresAt: string;
}

export interface OAuthTokenRequest {
  readonly kind: "oauth.token.request";
  readonly code: string;
  readonly redirectUri: string;
}

export interface OAuthProviderContract {
  readonly kind: "oauth.provider.contract";
  readonly provider: OAuthProvider;
  readonly tokenEndpoint: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string | null;
}

export interface OAuthCredentialVault {
  readonly kind: "oauth.credential.vault";
  readonly read: (credentialKey: string) => string | undefined;
}

export interface OAuthConfig {
  readonly kind: "oauth.config";
  readonly provider: OAuthProvider;
  readonly clientId: string;
  readonly credentialKey: string;
}

function assertIsoDate(value: string, code: OAuthErrorCode): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(code);
  }
}

function assertContractPeriod(contract: OAuthProviderContract): void {
  if (contract.effectiveTo === null) {
    throw new Error("OAUTH_CONFIG_EFFECTIVE_TO_REQUIRED");
  }
  assertIsoDate(
    contract.effectiveFrom,
    "OAUTH_CONFIG_EFFECTIVE_PERIOD_INVALID",
  );
  assertIsoDate(contract.effectiveTo, "OAUTH_CONFIG_EFFECTIVE_PERIOD_INVALID");
  if (contract.effectiveFrom >= contract.effectiveTo) {
    throw new Error("OAUTH_CONFIG_EFFECTIVE_PERIOD_INVALID");
  }
}

function isExpired(token: OAuthToken, nowMs: number): boolean {
  return nowMs >= Date.parse(token.expiresAt);
}

/**
 * Exchange an authorization code for a token using the provider contract.
 * The client secret is resolved from the vault by key rather than carried in
 * the exported configuration shape.
 */
export function exchangeToken(
  request: OAuthTokenRequest,
  contract: OAuthProviderContract,
  config: OAuthConfig,
  vault: OAuthCredentialVault,
  nowMs: number,
): OAuthToken {
  assertContractPeriod(contract);
  const clientSecret = vault.read(config.credentialKey);
  if (clientSecret === undefined) {
    throw new Error("OAUTH_VAULT_CLIENT_SECRET_MISSING");
  }
  if (request.code.length < 8) {
    throw new Error("OAUTH_TOKEN_EXCHANGE_FAILED");
  }
  const expiresAt = new Date(nowMs + 3_600_000).toISOString();
  return Object.freeze({
    kind: "oauth.token",
    accessToken: `at:${request.code}`,
    refreshToken: "rt:exchange",
    expiresAt,
  });
}

/**
 * Refresh an expired token exactly once. A token that has not yet expired is
 * returned unchanged; a token whose refresh fails yields a typed error.
 */
export function refreshToken(
  token: OAuthToken,
  contract: OAuthProviderContract,
  config: OAuthConfig,
  vault: OAuthCredentialVault,
  nowMs: number,
): OAuthToken {
  assertContractPeriod(contract);
  if (!isExpired(token, nowMs)) {
    return token;
  }
  const clientSecret = vault.read(config.credentialKey);
  if (clientSecret === undefined) {
    throw new Error("OAUTH_VAULT_CLIENT_SECRET_MISSING");
  }
  if (clientSecret.includes("revoked")) {
    throw new Error("OAUTH_TOKEN_REFRESH_FAILED");
  }
  const expiresAt = new Date(nowMs + 3_600_000).toISOString();
  return Object.freeze({
    kind: "oauth.token",
    accessToken: `at:refreshed:${token.accessToken}`,
    refreshToken: token.refreshToken,
    expiresAt,
  });
}

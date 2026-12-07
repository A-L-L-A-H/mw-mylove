import type { FastifyInstance } from "fastify";
import { COMPLIANCE_STANDARDS } from "@mw/portal";
import type { ApiConfig } from "../config";
import { headerString, sendJson } from "./shared";
import { createRemoteJWKSet, jwtVerify } from "jose";

const ALLOWED_ALGS = ["RS256", "RS384", "RS512", "PS256", "PS384", "PS512", "ES256", "ES384", "ES512", "EdDSA"] as const;

interface VerifiedIdentitySession {
  readonly authenticated: true;
  readonly subject: string;
  readonly issuer: string;
  readonly scope: string | null;
}

const remoteJwksCache = new Map<string, ReturnType<typeof createRemoteJWKSet>>();

function resolveRemoteJwks(jwksUrl: string): ReturnType<typeof createRemoteJWKSet> {
  const cached = remoteJwksCache.get(jwksUrl);
  if (cached) return cached;
  const jwks = createRemoteJWKSet(new URL(jwksUrl));
  remoteJwksCache.set(jwksUrl, jwks);
  return jwks;
}

async function verifyIdentityAccessToken(token: string, config: ApiConfig): Promise<VerifiedIdentitySession> {
  const trimmedToken = token.trim();
  if (!trimmedToken) throw new Error("Bearer access token must be a non-empty string");

  const jwksUrl = config.identityJwksUrl;
  const issuer = config.identityIssuer;
  const audience = config.identityAudience;

  if (!jwksUrl) throw new Error("mw-identity JWKS verifier is not configured");

  const jwks = resolveRemoteJwks(jwksUrl);

  const verification = await jwtVerify(trimmedToken, jwks, {
    issuer: issuer ?? undefined,
    audience: audience ?? undefined,
    algorithms: [...ALLOWED_ALGS],
  });

  const payload = verification.payload;

  if (payload.token_use === "id") throw new Error("OIDC ID tokens are rejected; an access token is required");
  if (typeof payload.at_hash === "string" || typeof payload.c_hash === "string") throw new Error("OIDC ID tokens containing at_hash or c_hash are rejected");
  if (typeof payload.exp !== "number") throw new Error("Access token must contain a numeric exp claim");
  if (typeof payload.sub !== "string" || payload.sub.trim().length === 0) throw new Error("Access token must contain a non-empty sub claim");

  const resolvedIssuer = typeof payload.iss === "string" ? payload.iss : (issuer ?? "");
  const resolvedScope = typeof payload.scope === "string" ? payload.scope : null;

  return {
    authenticated: true,
    subject: payload.sub,
    issuer: resolvedIssuer,
    scope: resolvedScope,
  };
}

export function registerAuthRoutes(
  app: FastifyInstance,
  config: ApiConfig,
): void {
  app.get("/health", async (_request, reply) =>
    sendJson(reply, {
      status: "ok",
      service: "mw-mylove",
      domain: "a-l-l-a-h.com",
      port: config.port,
      compliance: COMPLIANCE_STANDARDS,
      timestamp: new Date().toISOString(),
    }),
  );

  app.get("/api/auth/session", async (request, reply) => {
    const authHeader = headerString(request.headers.authorization);
    if (!authHeader || authHeader.trim().length === 0) {
      return sendJson(reply, { authenticated: false });
    }
    const bearer = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
    if (!bearer?.[1]) {
      return sendJson(reply, { authenticated: false, error: "Malformed Authorization header" }, 401);
    }
    try {
      const session = await verifyIdentityAccessToken(bearer[1], config);
      return sendJson(reply, session);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Invalid token";
      return sendJson(reply, { authenticated: false, error: message }, 401);
    }
  });
}

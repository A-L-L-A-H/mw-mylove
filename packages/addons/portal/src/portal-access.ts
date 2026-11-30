import { createHmac, timingSafeEqual } from "node:crypto";

export type PortalAccessErrorCode =
  "INVALID_TOKEN" | "TOKEN_EXPIRED" | "INVALID_TTL";

export class PortalAccessError extends Error {
  readonly code: PortalAccessErrorCode;

  constructor(code: PortalAccessErrorCode, message: string) {
    super(message);
    this.name = "PortalAccessError";
    this.code = code;
  }
}

export interface PortalDocument {
  readonly id: string;
  readonly ownerId: string;
  readonly title: string;
  readonly body: string;
}

export interface PortalTokenPayload {
  readonly userId: string;
  readonly expiresAt: number;
}

export function issuePortalToken(
  userId: string,
  secret: string,
  ttlSeconds: number,
  now: number = Date.now(),
): string {
  if (!userId.trim() || !secret.trim()) {
    throw new PortalAccessError(
      "INVALID_TOKEN",
      "Portal user and signing secret are required",
    );
  }
  if (!Number.isInteger(ttlSeconds) || ttlSeconds <= 0) {
    throw new PortalAccessError(
      "INVALID_TTL",
      "Portal token TTL must be a positive integer",
    );
  }
  const payload: PortalTokenPayload = {
    userId,
    expiresAt: now + ttlSeconds * 1000,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url",
  );
  const signature = createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
  return `${encodedPayload}.${signature}`;
}

function assertValidSignature(
  encodedPayload: string,
  signature: string,
  secret: string,
): void {
  const expectedSignature = createHmac("sha256", secret)
    .update(encodedPayload)
    .digest("base64url");
  const suppliedSignature = Buffer.from(signature, "utf8");
  const validSignature = Buffer.from(expectedSignature, "utf8");
  if (
    suppliedSignature.length !== validSignature.length ||
    !timingSafeEqual(suppliedSignature, validSignature)
  ) {
    throw new PortalAccessError(
      "INVALID_TOKEN",
      "Invalid portal token signature",
    );
  }
}

function parseTokenPayload(encodedPayload: string): PortalTokenPayload {
  let decoded: unknown;
  try {
    decoded = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    );
  } catch {
    throw new PortalAccessError(
      "INVALID_TOKEN",
      "Invalid portal token payload",
    );
  }
  if (typeof decoded !== "object" || decoded === null) {
    throw new PortalAccessError(
      "INVALID_TOKEN",
      "Invalid portal token payload",
    );
  }

  const payload = decoded as Partial<PortalTokenPayload>;
  if (
    typeof payload.userId !== "string" ||
    !payload.userId.trim() ||
    typeof payload.expiresAt !== "number" ||
    !Number.isFinite(payload.expiresAt)
  ) {
    throw new PortalAccessError(
      "INVALID_TOKEN",
      "Invalid portal token payload",
    );
  }
  return { userId: payload.userId, expiresAt: payload.expiresAt };
}

export function verifyPortalToken(
  token: string,
  secret: string,
  now: number = Date.now(),
): PortalTokenPayload {
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new PortalAccessError("INVALID_TOKEN", "Malformed portal token");
  }

  const [encodedPayload, signature] = parts as [string, string];
  assertValidSignature(encodedPayload, signature, secret);
  const payload = parseTokenPayload(encodedPayload);
  if (now >= payload.expiresAt) {
    throw new PortalAccessError("TOKEN_EXPIRED", "Portal token has expired");
  }
  return payload;
}

export function listVisibleDocuments(
  portalDocuments: readonly PortalDocument[],
  token: string,
  secret: string,
  now: number = Date.now(),
): readonly PortalDocument[] {
  const payload = verifyPortalToken(token, secret, now);
  return portalDocuments.filter(
    (document) => document.ownerId === payload.userId,
  );
}

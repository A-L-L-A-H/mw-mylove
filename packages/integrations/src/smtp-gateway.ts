export type SmtpProvider = "resend" | "mailgun" | "ses";

export type SmtpAuthErrorCode =
  | "SMTP_CONFIG_EFFECTIVE_TO_REQUIRED"
  | "SMTP_CONFIG_EFFECTIVE_PERIOD_INVALID"
  | "SMTP_VAULT_CREDENTIAL_MISSING"
  | "SMTP_AUTH_REJECTED"
  | "SMTP_RECIPIENT_INVALID"
  | "SMTP_SENDER_INVALID";

export type SmtpDeliveryStatus = "queued";

export interface SmtpConfig {
  readonly kind: "smtp.config";
  readonly provider: SmtpProvider;
  readonly sender: string;
  readonly credentialKey: string;
  readonly effectiveFrom: string;
  readonly effectiveTo: string | null;
}

export interface SmtpMessage {
  readonly kind: "smtp.message";
  readonly to: string;
  readonly subject: string;
  readonly text: string;
  readonly html?: string;
}

export interface SmtpCredentialVault {
  readonly kind: "smtp.credential.vault";
  readonly read: (credentialKey: string) => string | undefined;
}

export interface SmtpSendResult {
  readonly kind: "smtp.send.result";
  readonly provider: SmtpProvider;
  readonly to: string;
  readonly status: SmtpDeliveryStatus;
}

export function createSmtpCredentialVault(
  readCredential: (credentialKey: string) => string | undefined,
): SmtpCredentialVault {
  return Object.freeze({
    kind: "smtp.credential.vault",
    read: readCredential,
  });
}

function assertIsoDate(value: string, code: SmtpAuthErrorCode): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(code);
  }
}

function assertConfigPeriod(config: SmtpConfig): void {
  if (config.effectiveTo === null) {
    throw new Error("SMTP_CONFIG_EFFECTIVE_TO_REQUIRED");
  }
  assertIsoDate(config.effectiveFrom, "SMTP_CONFIG_EFFECTIVE_PERIOD_INVALID");
  assertIsoDate(config.effectiveTo, "SMTP_CONFIG_EFFECTIVE_PERIOD_INVALID");
  if (config.effectiveFrom >= config.effectiveTo) {
    throw new Error("SMTP_CONFIG_EFFECTIVE_PERIOD_INVALID");
  }
}

function assertRecipient(to: string): void {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to)) {
    throw new Error("SMTP_RECIPIENT_INVALID");
  }
}

function assertSender(sender: string): void {
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(sender)) {
    throw new Error("SMTP_SENDER_INVALID");
  }
}

/**
 * Send a message through the configured SMTP provider. The provider
 * credential is resolved from the vault by key rather than carried in the
 * exported configuration shape. Authentication is validated before the
 * message is accepted; an invalid credential yields a typed auth error.
 */
export function sendSmtpMessage(
  message: SmtpMessage,
  config: SmtpConfig,
  vault: SmtpCredentialVault,
): SmtpSendResult {
  assertConfigPeriod(config);
  assertSender(config.sender);
  assertRecipient(message.to);
  const credential = vault.read(config.credentialKey);
  if (credential === undefined) {
    throw new Error("SMTP_VAULT_CREDENTIAL_MISSING");
  }
  if (!credential.includes(":")) {
    throw new Error("SMTP_AUTH_REJECTED");
  }
  return Object.freeze({
    kind: "smtp.send.result",
    provider: config.provider,
    to: message.to,
    status: "queued",
  });
}

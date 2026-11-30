import { describe, expect, it } from "bun:test";
import {
  createSmtpCredentialVault,
  sendSmtpMessage,
  type SmtpConfig,
  type SmtpMessage,
} from "../src/smtp-gateway";

const config: SmtpConfig = {
  kind: "smtp.config",
  provider: "resend",
  sender: "no-reply@example.com",
  credentialKey: "smtp.resend",
  effectiveFrom: "2024-01-01",
  effectiveTo: "2027-01-01",
};

const message: SmtpMessage = {
  kind: "smtp.message",
  to: "user@example.com",
  subject: "Hello",
  text: "Body",
};

const vault = createSmtpCredentialVault(() => "re_abc123:secret");

describe("smtp gateway", () => {
  it("sends through the configured provider", () => {
    const result = sendSmtpMessage(message, config, vault);
    expect(result.kind).toBe("smtp.send.result");
    expect(result.provider).toBe("resend");
    expect(result.to).toBe("user@example.com");
    expect(result.status).toBe("queued");
  });

  it("returns a typed auth error when the credential is missing", () => {
    const emptyVault = createSmtpCredentialVault(() => undefined);
    expect(() => sendSmtpMessage(message, config, emptyVault)).toThrow(
      "SMTP_VAULT_CREDENTIAL_MISSING",
    );
  });

  it("returns a typed auth error when the credential is rejected", () => {
    const badVault = createSmtpCredentialVault(() => "not-valid");
    expect(() => sendSmtpMessage(message, config, badVault)).toThrow(
      "SMTP_AUTH_REJECTED",
    );
  });

  it("rejects a missing effective-to date on the config", () => {
    const openEnded: SmtpConfig = { ...config, effectiveTo: null };
    expect(() => sendSmtpMessage(message, openEnded, vault)).toThrow(
      "SMTP_CONFIG_EFFECTIVE_TO_REQUIRED",
    );
  });

  it("rejects an invalid recipient address", () => {
    const badMessage: SmtpMessage = { ...message, to: "not-an-email" };
    expect(() => sendSmtpMessage(badMessage, config, vault)).toThrow(
      "SMTP_RECIPIENT_INVALID",
    );
  });
});

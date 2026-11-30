export interface OutboundEmail {
  readonly id: string;
  readonly to: string;
  readonly subject: string;
  readonly body: string;
}

export interface MailTransport {
  send(email: OutboundEmail): Promise<{ messageId: string }>;
}

export interface MailDeliveryResult {
  readonly id: string;
  readonly status: "sent" | "failed";
  readonly messageId?: string;
  readonly error?: string;
}

export async function processMailQueue(
  emails: readonly OutboundEmail[],
  transport: MailTransport
): Promise<readonly MailDeliveryResult[]> {
  const results: MailDeliveryResult[] = [];
  for (const email of emails) {
    try {
      const { messageId } = await transport.send(email);
      results.push({ id: email.id, status: "sent", messageId });
    } catch (err) {
      results.push({
        id: email.id,
        status: "failed",
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
  return results;
}

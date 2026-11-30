export interface WebhookPayload {
  readonly id: string;
  readonly url: string;
  readonly event: string;
  readonly body: Record<string, unknown>;
}

export interface WebhookSender {
  post(url: string, body: Record<string, unknown>): Promise<{ status: number }>;
}

export interface WebhookDispatchResult {
  readonly id: string;
  readonly delivered: boolean;
  readonly status?: number;
}

export async function dispatchWebhook(
  payload: WebhookPayload,
  sender: WebhookSender,
): Promise<WebhookDispatchResult> {
  const res = await sender.post(payload.url, payload.body);
  return {
    id: payload.id,
    delivered: res.status >= 200 && res.status < 300,
    status: res.status,
  };
}

export interface RetryPolicy {
  readonly maxAttempts: number;
  readonly baseDelayMs: number;
}

export function computeBackoffMs(attempt: number, policy: RetryPolicy): number {
  const safeAttempt = Math.max(1, attempt);
  return policy.baseDelayMs * 2 ** (safeAttempt - 1);
}

export function shouldRetryWebhook(
  attempt: number,
  policy: RetryPolicy,
): boolean {
  return attempt < policy.maxAttempts;
}

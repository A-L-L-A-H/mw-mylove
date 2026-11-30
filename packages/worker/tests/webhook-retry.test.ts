import { describe, expect, it } from "bun:test";
import { computeBackoffMs, shouldRetryWebhook } from "../src/webhook-retry";

describe("webhook-retry", () => {
  it("computes exponential backoff and enforces maxAttempts", () => {
    const policy = { maxAttempts: 3, baseDelayMs: 1000 };
    expect(computeBackoffMs(1, policy)).toBe(1000);
    expect(computeBackoffMs(2, policy)).toBe(2000);
    expect(computeBackoffMs(3, policy)).toBe(4000);
    expect(shouldRetryWebhook(2, policy)).toBe(true);
    expect(shouldRetryWebhook(3, policy)).toBe(false);
  });
});

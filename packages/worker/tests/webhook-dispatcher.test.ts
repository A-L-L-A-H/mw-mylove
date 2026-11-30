import { describe, expect, it } from "bun:test";
import { dispatchWebhook } from "../src/webhook-dispatcher";

describe("dispatchWebhook", () => {
  it("marks 2xx responses as delivered and non-2xx as failed", async () => {
    const ok = await dispatchWebhook(
      {
        id: "wh-1",
        url: "https://example.com/hook",
        event: "order.paid",
        body: { id: "1" },
      },
      {
        async post() {
          return { status: 202 };
        },
      },
    );
    const fail = await dispatchWebhook(
      {
        id: "wh-2",
        url: "https://example.com/hook",
        event: "order.paid",
        body: { id: "2" },
      },
      {
        async post() {
          return { status: 500 };
        },
      },
    );

    expect(ok).toEqual({ id: "wh-1", delivered: true, status: 202 });
    expect(fail).toEqual({ id: "wh-2", delivered: false, status: 500 });
  });
});

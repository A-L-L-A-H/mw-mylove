import { describe, expect, it } from "bun:test";
import { processMailQueue } from "../src/mail-gateway-worker";

describe("processMailQueue", () => {
  it("sends queued emails and isolates transport failures", async () => {
    const results = await processMailQueue(
      [
        { id: "e-1", to: "a@example.com", subject: "Hi", body: "1" },
        { id: "e-2", to: "b@example.com", subject: "Hi", body: "2" },
      ],
      {
        async send(email) {
          if (email.id === "e-2") {
            throw new Error("SMTP timeout");
          }
          return { messageId: `msg-${email.id}` };
        },
      },
    );

    expect(results).toEqual([
      { id: "e-1", status: "sent", messageId: "msg-e-1" },
      { id: "e-2", status: "failed", error: "SMTP timeout" },
    ]);
  });
});

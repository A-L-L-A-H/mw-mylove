import { describe, expect, it } from "bun:test";
import { InboxDedupError, InboxDeduplicator } from "../src/inbox-dedup";

describe("InboxDeduplicator", () => {
  it("processes first delivery and ignores duplicate eventIds", () => {
    const dedup = new InboxDeduplicator();
    let count = 0;

    const first = dedup.process(
      { eventId: "evt-1", topic: "order.paid", payload: { id: "1" } },
      () => {
        count += 1;
        return "ok";
      },
    );
    const second = dedup.process(
      { eventId: "evt-1", topic: "order.paid", payload: { id: "1" } },
      () => {
        count += 1;
        return "ok";
      },
    );

    expect(first).toEqual({ processed: true, duplicate: false, result: "ok" });
    expect(second).toEqual({ processed: false, duplicate: true });
    expect(count).toBe(1);
    expect(dedup.hasSeen("evt-1")).toBe(true);
  });

  it("throws INVALID_EVENT_ID when eventId is empty", () => {
    const dedup = new InboxDeduplicator();
    expect(() =>
      dedup.process({ eventId: "", topic: "x", payload: {} }, () => "ok"),
    ).toThrow(InboxDedupError);
  });
});

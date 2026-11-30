import { describe, expect, it } from "bun:test";
import { RealtimeBus } from "../src/realtime-bus";

describe("RealtimeBus", () => {
  it("delivers published events to active subscribers and supports unsubscribe", () => {
    const bus = new RealtimeBus();
    const received: unknown[] = [];
    const unsub = bus.subscribe("record:inv-1", (payload) =>
      received.push(payload),
    );

    expect(bus.publish("record:inv-1", { status: "posted" })).toBe(1);
    unsub();
    expect(bus.publish("record:inv-1", { status: "paid" })).toBe(0);
    expect(received).toEqual([{ status: "posted" }]);
  });
});

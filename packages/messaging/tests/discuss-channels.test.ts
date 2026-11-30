import { describe, expect, it } from "bun:test";
import { DiscussChannelRegistry } from "../src/discuss-channels";

describe("DiscussChannelRegistry", () => {
  it("creates channels, adds members idempotently, and lists user channels", () => {
    const registry = new DiscussChannelRegistry();
    registry.create({ id: "ch-1", name: "general", memberIds: ["u-1"] });
    registry.addMember("ch-1", "u-2");
    registry.addMember("ch-1", "u-2");

    const u2Channels = registry.listForUser("u-2");
    expect(u2Channels).toHaveLength(1);
    expect(u2Channels[0]?.memberIds).toEqual(["u-1", "u-2"]);
  });
});

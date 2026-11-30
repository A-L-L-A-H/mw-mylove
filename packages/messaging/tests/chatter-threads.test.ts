import { describe, expect, it } from "bun:test";
import { ChatterThreadStore } from "../src/chatter-threads";

describe("ChatterThreadStore", () => {
  it("posts comments and internal notes and lists them by recordId", () => {
    const store = new ChatterThreadStore();
    store.post({
      id: "m-1",
      recordId: "inv-1",
      authorId: "u-1",
      kind: "comment",
      body: "Sent to customer",
      createdAt: "2026-11-30T00:00:00.000Z",
    });
    store.post({
      id: "m-2",
      recordId: "inv-1",
      authorId: "u-2",
      kind: "note",
      body: "Internal check",
      parentId: "m-1",
      createdAt: "2026-11-30T00:01:00.000Z",
    });

    const thread = store.listForRecord("inv-1");
    expect(thread).toHaveLength(2);
    expect(thread[1]?.parentId).toBe("m-1");
  });
});

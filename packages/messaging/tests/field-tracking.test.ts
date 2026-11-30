import { describe, expect, it } from "bun:test";
import { diffTrackedFields } from "../src/field-tracking";

describe("diffTrackedFields", () => {
  it("returns only tracked fields whose values changed", () => {
    const changes = diffTrackedFields(
      { status: "draft", amount: 100, notes: "a" },
      { status: "posted", amount: 100, notes: "b" },
      ["status", "amount"],
    );
    expect(changes).toEqual([
      { field: "status", before: "draft", after: "posted" },
    ]);
  });
});

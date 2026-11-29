import { describe, expect, test } from "bun:test";
import { Context } from "../src/context.ts";

describe("context type", () => {
  test("merge returns new context", () => {
    const base = new Context({ tenant: "acme", lang: "en_US" });
    const extra = new Context({ lang: "id_ID", tz: "Asia/Jakarta" });
    const merged = base.merge(extra);

    expect(merged).not.toBe(base);
    expect(merged).not.toBe(extra);
    expect(merged.get("tenant")).toBe("acme");
    expect(merged.get("lang")).toBe("id_ID");
    expect(merged.get("tz")).toBe("Asia/Jakarta");
  });

  test("original context unchanged after merge", () => {
    const base = new Context({ tenant: "acme", lang: "en_US" });
    const extra = new Context({ lang: "id_ID" });
    base.merge(extra);

    expect(base.get("lang")).toBe("en_US");
    expect(base.get("tz")).toBeUndefined();
  });

  test("set returns new context with value", () => {
    const base = new Context({ tenant: "acme" });
    const next = base.set("user", 42);

    expect(next).not.toBe(base);
    expect(next.get("user")).toBe(42);
    expect(base.get("user")).toBeUndefined();
  });
});

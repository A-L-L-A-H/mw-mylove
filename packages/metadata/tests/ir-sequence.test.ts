import { describe, expect, test } from "bun:test";
import { SequenceEngine, SequenceError } from "../src/ir-sequence.ts";

describe("ir-sequence (W067)", () => {
  test("sequence applies prefix padding", () => {
    const engine = new SequenceEngine();
    engine.define({ name: "sale.order", prefix: "SO", padding: 5 });

    expect(engine.next("sale.order")).toBe("SO00001");
    expect(engine.next("sale.order")).toBe("SO00002");
    expect(engine.next("sale.order")).toBe("SO00003");
  });

  test("date range applied with year suffix", () => {
    const engine = new SequenceEngine();
    engine.define({
      name: "account.move",
      prefix: "INV",
      padding: 4,
      ranges: [{ from: "2026-01-01", to: "2026-12-31" }],
    });

    expect(engine.next("account.move", "2026-03-15")).toBe("INV0001/2026");
  });

  test("per-year counters reset with ranges", () => {
    const engine = new SequenceEngine();
    engine.define({
      name: "seq",
      prefix: "S",
      padding: 3,
      ranges: [
        { from: "2025-01-01", to: "2025-12-31" },
        { from: "2026-01-01", to: "2026-12-31" },
      ],
    });

    engine.next("seq", "2025-06-01");
    const second2025 = engine.next("seq", "2025-07-01");
    const first2026 = engine.next("seq", "2026-01-15");

    expect(second2025).toBe("S002/2025");
    expect(first2026).toBe("S001/2026");
  });

  test("date outside range rejected", () => {
    const engine = new SequenceEngine();
    engine.define({
      name: "seq",
      prefix: "S",
      padding: 3,
      ranges: [{ from: "2026-01-01", to: "2026-12-31" }],
    });
    expect(() => engine.next("seq", "2030-01-01")).toThrow("DATE_OUT_OF_RANGE");
  });

  test("ranged sequence without date rejected", () => {
    const engine = new SequenceEngine();
    engine.define({
      name: "seq",
      prefix: "S",
      padding: 3,
      ranges: [{ from: "2026-01-01", to: "2026-12-31" }],
    });
    expect(() => engine.next("seq")).toThrow("DATE_REQUIRED");
  });

  test("concurrent next values have no gap policy violation - block allocation", () => {
    const engine = new SequenceEngine();
    engine.define({ name: "bulk", prefix: "B", padding: 4 });

    const firstBlockEnd = engine.allocateBlock("bulk", 100);
    expect(firstBlockEnd).toBe(100);
    const secondBlockEnd = engine.allocateBlock("bulk", 100);
    expect(secondBlockEnd).toBe(200);

    expect(engine.currentValue("bulk")).toBe(200);
  });

  test("allocateBlock then next continues monotonically", () => {
    const engine = new SequenceEngine();
    engine.define({ name: "mono", prefix: "M", padding: 3 });

    engine.allocateBlock("mono", 10);
    const value = engine.next("mono");
    expect(value).toBe("M011");
  });

  test("unknown sequence throws", () => {
    const engine = new SequenceEngine();
    expect(() => engine.next("ghost")).toThrow("SEQUENCE_NOT_FOUND");
  });

  test("duplicate sequence rejected", () => {
    const engine = new SequenceEngine();
    engine.define({ name: "s", padding: 1 });
    expect(() => engine.define({ name: "s", padding: 1 })).toThrow(
      "SEQUENCE_EXISTS",
    );
  });

  test("invalid padding rejected", () => {
    const engine = new SequenceEngine();
    expect(() => engine.define({ name: "s", padding: 0 })).toThrow(
      "PADDING_INVALID",
    );
  });

  test("allocateBlock invalid size rejected", () => {
    const engine = new SequenceEngine();
    engine.define({ name: "s", padding: 1 });
    expect(() => engine.allocateBlock("s", 0)).toThrow("BLOCK_SIZE_INVALID");
  });

  test("errors are SequenceError instances", () => {
    const engine = new SequenceEngine();
    try {
      engine.next("nope");
    } catch (error) {
      expect(error).toBeInstanceOf(SequenceError);
    }
  });
});

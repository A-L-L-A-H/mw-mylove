import { describe, expect, it } from "bun:test";
import { StockReservationLedger } from "../src/stock-move-reservation";

function seededLedger(allowNegativeStock = false): StockReservationLedger {
  const ledger = new StockReservationLedger({ allowNegativeStock });
  ledger.seed("PROD-A", 10);
  return ledger;
}

describe("stock move reservation", () => {
  it("reservation concurrency safe", () => {
    const ledger = seededLedger();
    const first = ledger.reserve("PROD-A", 7);

    expect(first.position.reserved).toBe(7);
    expect(first.position.available).toBe(3);
    expect(first.position.version).toBe(1);

    // Second writer using the stale version captured before the first write
    // must lose the race instead of over-committing available stock.
    expect(() => ledger.reserve("PROD-A", 3, 0)).toThrow(
      "RESERVE_STALE_VERSION",
    );

    const second = ledger.reserve("PROD-A", 3, first.position.version);
    expect(second.position.reserved).toBe(10);
    expect(second.position.available).toBe(0);
    expect(second.position.version).toBe(2);
    expect(ledger.position("PROD-A").version).toBe(2);
  });

  it("negative stock blocked unless policy allows", () => {
    const strict = seededLedger(false);
    expect(() => strict.reserve("PROD-A", 11)).toThrow(
      "RESERVE_NEGATIVE_STOCK",
    );
    expect(strict.position("PROD-A").reserved).toBe(0);

    const lenient = seededLedger(true);
    const over = lenient.reserve("PROD-A", 11);
    expect(over.position.reserved).toBe(11);
    expect(over.position.available).toBe(-1);
  });

  it("release restores availability and bumps version", () => {
    const ledger = seededLedger();
    ledger.reserve("PROD-A", 6);

    const afterRelease = ledger.release("PROD-A", 4);

    expect(afterRelease.reserved).toBe(2);
    expect(afterRelease.available).toBe(8);
    expect(afterRelease.version).toBe(2);
  });

  it("rejects releasing more than reserved", () => {
    const ledger = seededLedger();
    ledger.reserve("PROD-A", 5);

    expect(() => ledger.release("PROD-A", 6)).toThrow(
      "RESERVE_RELEASE_EXCESS",
    );
  });

  it("rejects invalid quantities and unknown products", () => {
    const ledger = seededLedger();

    expect(() => ledger.reserve("PROD-A", 0)).toThrow("RESERVE_QTY_INVALID");
    expect(() => ledger.reserve("PROD-A", 2.5)).toThrow(
      "RESERVE_QTY_INVALID",
    );
    expect(() => ledger.reserve("PROD-GHOST", 1)).toThrow(
      "RESERVE_UNKNOWN_PRODUCT",
    );
    expect(() => ledger.seed("PROD-A", 5)).toThrow("RESERVE_SEED_DUPLICATE");
  });
});

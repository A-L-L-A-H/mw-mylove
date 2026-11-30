import { describe, expect, it } from "bun:test";

import {
  createRentalQuote,
  recordRentalReturn,
  type RentalAsset,
  RentalOrderError,
} from "../src/rental-order";

const asset: RentalAsset = {
  id: "drill-01",
  availableUnits: 3,
  dailyRateCents: 2000,
  lateFeePerDayCents: 1500,
};

describe("rental-order", () => {
  it("checks availability before creating a quote", () => {
    const order = createRentalQuote(
      "ro-1",
      asset,
      2,
      "2026-03-01",
      "2026-03-04",
    );
    expect(order.status).toBe("quoted");
    expect(order.baseTotalCents).toBe(12000);
    expect(order.lateFeeCents).toBe(0);
  });

  it("rejects quote when requested quantity exceeds availability", () => {
    expect(() =>
      createRentalQuote("ro-2", asset, 4, "2026-03-01", "2026-03-04"),
    ).toThrow(RentalOrderError);
  });

  it("rejects quote when due date is not after start date", () => {
    expect(() =>
      createRentalQuote("ro-3", asset, 1, "2026-03-04", "2026-03-04"),
    ).toThrow(RentalOrderError);
  });

  it("records late fee when returned after due date", () => {
    const order = createRentalQuote(
      "ro-4",
      asset,
      2,
      "2026-03-01",
      "2026-03-04",
    );
    const returned = recordRentalReturn(order, asset, "2026-03-06");

    expect(returned.status).toBe("returned");
    expect(returned.lateFeeCents).toBe(6000);
    expect(returned.returnedDate).toBe("2026-03-06");
  });

  it("rejects recording return twice", () => {
    const order = createRentalQuote(
      "ro-5",
      asset,
      1,
      "2026-03-01",
      "2026-03-04",
    );
    const returned = recordRentalReturn(order, asset, "2026-03-04");

    expect(returned.lateFeeCents).toBe(0);
    expect(() => recordRentalReturn(returned, asset, "2026-03-05")).toThrow(
      RentalOrderError,
    );
  });
});

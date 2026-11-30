import { describe, expect, it } from "bun:test";
import { computePricelistTotal, convertUom } from "../src/uom-pricelist-tax";

describe("uom-pricelist-tax", () => {
  it("converts UoM using factor and applies pricelist discount and tax", () => {
    const kg = { code: "kg", factorToBase: 1000 };
    const g = { code: "g", factorToBase: 1 };
    expect(convertUom(2.5, kg, g)).toBe(2500);

    const price = computePricelistTotal(
      { basePrice: 100, discountRate: 0.1, taxRate: 0.11 },
      2,
    );
    expect(price.subtotal).toBe(180);
    expect(price.tax).toBeCloseTo(19.8, 5);
    expect(price.total).toBeCloseTo(199.8, 5);
  });
});

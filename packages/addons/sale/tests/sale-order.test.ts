import { describe, expect, it } from "bun:test";
import { computeOrderLineTotal, confirmQuotation } from "../src/sale-order";

describe("sale-order", () => {
  it("confirms quotation to order and applies line discount and tax", () => {
    const confirmed = confirmQuotation({
      id: "SO-1",
      partnerId: "p-1",
      state: "quotation",
      lines: [
        {
          productId: "prod-1",
          qty: 2,
          unitPrice: 100,
          discountRate: 0.1,
          taxRate: 0.1,
        },
      ],
    });
    expect(confirmed.state).toBe("confirmed");

    const totals = computeOrderLineTotal(confirmed.lines[0]!);
    expect(totals.subtotal).toBe(180);
    expect(totals.tax).toBe(18);
    expect(totals.total).toBe(198);
  });
});

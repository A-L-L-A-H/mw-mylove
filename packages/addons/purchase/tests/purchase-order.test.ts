import { describe, expect, it } from "bun:test";
import { confirmRfqToPurchaseOrder } from "../src/purchase-order.ts";

describe("W7.5 purchase order", () => {
  it("RFQ confirms to purchase order", () => {
    const purchaseOrder = confirmRfqToPurchaseOrder({
      id: "RFQ-001",
      state: "rfq",
      supplierId: "SUP-001",
      lineCount: 2,
      approvedBy: "user_approver",
    });

    expect(purchaseOrder).toEqual({
      kind: "purchase.order",
      sourceRfqId: "RFQ-001",
      supplierId: "SUP-001",
      lineCount: 2,
      state: "purchase",
      approvedBy: "user_approver",
      receiptState: "pending",
      ledgerState: "not_posted",
    });
  });

  it("approval required before confirmation", () => {
    expect(() =>
      confirmRfqToPurchaseOrder({
        id: "RFQ-002",
        state: "rfq",
        supplierId: "SUP-002",
        lineCount: 1,
      }),
    ).toThrow("PO_APPROVAL_REQUIRED");

    expect(() =>
      confirmRfqToPurchaseOrder({
        id: "RFQ-003",
        state: "cancelled",
        supplierId: "SUP-003",
        lineCount: 1,
        approvedBy: "user_approver",
      }),
    ).toThrow("PO_SOURCE_NOT_RFQ");

    expect(() =>
      confirmRfqToPurchaseOrder({
        id: "RFQ-004",
        state: "rfq",
        supplierId: "SUP-004",
        lineCount: 0,
        approvedBy: "user_approver",
      }),
    ).toThrow("PO_LINES_REQUIRED");
  });
});

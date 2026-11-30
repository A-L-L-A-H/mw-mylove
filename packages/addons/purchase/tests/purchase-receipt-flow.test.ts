import { describe, expect, it } from "bun:test";
import type { PurchaseOrder } from "../src/purchase-order";
import {
  receivePurchaseOrder,
  threeWayMatch,
  type PurchaseOrderLine,
  type VendorBill,
} from "../src/purchase-receipt-flow";

const baseOrder: PurchaseOrder = {
  kind: "purchase.order",
  sourceRfqId: "RFQ-1",
  supplierId: "SUP-1",
  lineCount: 2,
  state: "purchase",
  approvedBy: "alice",
  receiptState: "pending",
  ledgerState: "not_posted",
};

const lines: readonly PurchaseOrderLine[] = [
  { productId: "PROD-A", qty: 3 },
  { productId: "PROD-B", qty: 5 },
];

const bill: VendorBill = {
  kind: "vendor.bill",
  orderRef: "RFQ-1",
  lineCount: 2,
};

describe("purchase receipt flow", () => {
  it("receipt creates stock move", () => {
    const receipt = receivePurchaseOrder(baseOrder, lines);

    expect(receipt.kind).toBe("purchase.receipt");
    expect(receipt.state).toBe("received");
    expect(receipt.ledgerState).toBe("not_posted");
    expect(receipt.moves).toHaveLength(2);
    expect(receipt.moves[0]).toEqual({
      kind: "stock.move",
      productId: "PROD-A",
      direction: "in",
      qty: 3,
      state: "done",
    });
    expect(receipt.moves[1]!.productId).toBe("PROD-B");
    expect(receipt.moves.map((move) => move.productId)).toEqual([
      "PROD-A",
      "PROD-B",
    ]);
  });

  it("rejects receipt with mismatched line count", () => {
    expect(() => receivePurchaseOrder(baseOrder, lines.slice(0, 1))).toThrow(
      "PO_RECEIPT_LINE_MISMATCH",
    );
  });

  it("rejects receipt with invalid quantity", () => {
    expect(() =>
      receivePurchaseOrder(baseOrder, [
        { productId: "PROD-A", qty: 0 },
        { productId: "PROD-B", qty: 5 },
      ]),
    ).toThrow("PO_RECEIPT_QTY_INVALID");
  });

  it("three way match compares order receipt bill", () => {
    const receipt = receivePurchaseOrder(baseOrder, lines);

    const match = threeWayMatch(baseOrder, receipt, bill);

    expect(match.ok).toBe(true);
    expect(match.orderRef).toBe("RFQ-1");
    expect(match.comparedLineCount).toBe(2);
  });

  it("rejects bill whose line count differs from order", () => {
    const receipt = receivePurchaseOrder(baseOrder, lines);
    const shortBill: VendorBill = { ...bill, lineCount: 1 };

    expect(() => threeWayMatch(baseOrder, receipt, shortBill)).toThrow(
      "THREE_WAY_BILL_LINES",
    );
  });

  it("rejects receipt from another order", () => {
    const receipt = receivePurchaseOrder(baseOrder, lines);
    const otherOrder: PurchaseOrder = { ...baseOrder, sourceRfqId: "RFQ-2" };

    expect(() => threeWayMatch(otherOrder, receipt, bill)).toThrow(
      "THREE_WAY_RECEIPT_ORDER",
    );
  });
});

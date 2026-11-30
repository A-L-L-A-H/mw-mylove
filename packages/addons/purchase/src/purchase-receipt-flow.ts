import type { PurchaseOrder } from "./purchase-order";

export interface PurchaseOrderLine {
  readonly productId: string;
  readonly qty: number;
}

/** Structural view of a purchase order; state fields widened so guards stay live. */
export interface ReceiptEligibleOrder {
  readonly sourceRfqId: string;
  readonly state: string;
  readonly receiptState: string;
  readonly lineCount: number;
}

export interface StockMove {
  readonly kind: "stock.move";
  readonly productId: string;
  readonly direction: "in";
  readonly qty: number;
  readonly state: "done";
}

export interface PurchaseReceipt {
  readonly kind: "purchase.receipt";
  readonly orderRef: string;
  readonly state: "received";
  readonly moves: readonly StockMove[];
  readonly ledgerState: "not_posted";
}

export interface VendorBill {
  readonly kind: "vendor.bill";
  readonly orderRef: string;
  readonly lineCount: number;
}

export interface ThreeWayMatch {
  readonly ok: true;
  readonly orderRef: string;
  readonly comparedLineCount: number;
}

export function receivePurchaseOrder(
  order: PurchaseOrder | ReceiptEligibleOrder,
  lines: readonly PurchaseOrderLine[],
): PurchaseReceipt {
  if (order.state !== "purchase") {
    throw new Error(
      `PO_RECEIPT_STATE: '${order.sourceRfqId}' is in state '${order.state}'`,
    );
  }
  if (order.receiptState !== "pending") {
    throw new Error(
      `PO_RECEIPT_ALREADY: '${order.sourceRfqId}' already received`,
    );
  }
  if (lines.length !== order.lineCount) {
    throw new Error(
      `PO_RECEIPT_LINE_MISMATCH: expected ${String(order.lineCount)} ` +
        `lines, got ${String(lines.length)}`,
    );
  }
  const invalid = lines.find(
    (line) => !Number.isFinite(line.qty) || line.qty <= 0,
  );
  if (invalid) {
    throw new Error(
      `PO_RECEIPT_QTY_INVALID: line '${invalid.productId}' has ` +
        `qty ${String(invalid.qty)}`,
    );
  }

  const moves: readonly StockMove[] = lines.map((line) => ({
    kind: "stock.move",
    productId: line.productId,
    direction: "in",
    qty: line.qty,
    state: "done",
  }));

  return {
    kind: "purchase.receipt",
    orderRef: order.sourceRfqId,
    state: "received",
    moves,
    ledgerState: "not_posted",
  };
}

export function threeWayMatch(
  order: PurchaseOrder | ReceiptEligibleOrder,
  receipt: PurchaseReceipt,
  bill: VendorBill,
): ThreeWayMatch {
  if (receipt.orderRef !== order.sourceRfqId) {
    throw new Error(
      `THREE_WAY_RECEIPT_ORDER: receipt '${receipt.orderRef}' does not ` +
        `belong to order '${order.sourceRfqId}'`,
    );
  }
  if (bill.orderRef !== order.sourceRfqId) {
    throw new Error(
      `THREE_WAY_BILL_ORDER: bill for '${bill.orderRef}' does not match ` +
        `order '${order.sourceRfqId}'`,
    );
  }
  if (receipt.moves.length !== order.lineCount) {
    throw new Error(
      `THREE_WAY_RECEIPT_LINES: order has ${String(order.lineCount)} ` +
        `lines, receipt has ${String(receipt.moves.length)}`,
    );
  }
  if (bill.lineCount !== order.lineCount) {
    throw new Error(
      `THREE_WAY_BILL_LINES: order has ${String(order.lineCount)} lines, ` +
        `bill has ${String(bill.lineCount)}`,
    );
  }

  return {
    ok: true,
    orderRef: order.sourceRfqId,
    comparedLineCount: order.lineCount,
  };
}

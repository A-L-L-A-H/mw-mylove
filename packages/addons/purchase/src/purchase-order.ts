export type RfqState = "rfq" | "cancelled";

export interface PurchaseRfq {
  readonly id: string;
  readonly state: RfqState;
  readonly supplierId: string;
  readonly lineCount: number;
  readonly approvedBy?: string;
}

export interface PurchaseOrder {
  readonly kind: "purchase.order";
  readonly sourceRfqId: string;
  readonly supplierId: string;
  readonly lineCount: number;
  readonly state: "purchase";
  readonly approvedBy: string;
  readonly receiptState: "pending";
  readonly ledgerState: "not_posted";
}

export function confirmRfqToPurchaseOrder(rfq: PurchaseRfq): PurchaseOrder {
  if (rfq.state !== "rfq") {
    throw new Error(
      `PO_SOURCE_NOT_RFQ: '${rfq.id}' cannot confirm from state '${rfq.state}'`,
    );
  }
  const approver = rfq.approvedBy;
  if (!approver) {
    throw new Error(`PO_APPROVAL_REQUIRED: '${rfq.id}' has no approver`);
  }
  if (rfq.lineCount <= 0) {
    throw new Error(`PO_LINES_REQUIRED: '${rfq.id}' has no lines`);
  }

  return {
    kind: "purchase.order",
    sourceRfqId: rfq.id,
    supplierId: rfq.supplierId,
    lineCount: rfq.lineCount,
    state: "purchase",
    approvedBy: approver,
    receiptState: "pending",
    ledgerState: "not_posted",
  };
}

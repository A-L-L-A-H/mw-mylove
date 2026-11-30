export type InvoicePolicy = "order" | "delivery";

export interface SaleOrderLinkInput {
  readonly orderId: string;
  readonly state: "draft" | "sent" | "sale" | "done" | "cancel";
  readonly invoicePolicy: InvoicePolicy;
  readonly deliveredQty: number;
  readonly orderedQty: number;
}

export interface DeliveryLink {
  readonly kind: "stock.picking";
  readonly orderId: string;
  readonly state: "assigned" | "done";
}

export interface InvoiceLink {
  readonly kind: "account.move";
  readonly orderId: string;
  readonly policy: InvoicePolicy;
  readonly qtyToInvoice: number;
}

export function createDeliveryLinkForConfirmedOrder(
  order: SaleOrderLinkInput,
): DeliveryLink | null {
  if (order.state !== "sale" && order.state !== "done") {
    return null;
  }

  return {
    kind: "stock.picking",
    orderId: order.orderId,
    state: order.deliveredQty >= order.orderedQty ? "done" : "assigned",
  };
}

export function createInvoiceLinkByPolicy(
  order: SaleOrderLinkInput,
): InvoiceLink | null {
  if (order.state !== "sale" && order.state !== "done") {
    return null;
  }

  const qtyToInvoice =
    order.invoicePolicy === "order" ? order.orderedQty : order.deliveredQty;

  if (qtyToInvoice <= 0) {
    return null;
  }

  return {
    kind: "account.move",
    orderId: order.orderId,
    policy: order.invoicePolicy,
    qtyToInvoice,
  };
}

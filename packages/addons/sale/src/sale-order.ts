export type SaleOrderState = "quotation" | "confirmed" | "cancelled";

export interface SaleOrderLine {
  readonly productId: string;
  readonly qty: number;
  readonly unitPrice: number;
  readonly discountRate: number;
  readonly taxRate: number;
}

export interface SaleOrder {
  readonly id: string;
  readonly partnerId: string;
  readonly state: SaleOrderState;
  readonly lines: readonly SaleOrderLine[];
}

export function computeOrderLineTotal(line: SaleOrderLine): {
  readonly subtotal: number;
  readonly tax: number;
  readonly total: number;
} {
  const subtotal = line.qty * line.unitPrice * (1 - line.discountRate);
  const tax = subtotal * line.taxRate;
  return { subtotal, tax, total: subtotal + tax };
}

export function confirmQuotation(order: SaleOrder): SaleOrder {
  return { ...order, state: "confirmed" };
}

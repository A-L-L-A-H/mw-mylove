export interface UomDefinition {
  readonly code: string;
  readonly factorToBase: number;
}

export function convertUom(
  qty: number,
  from: UomDefinition,
  to: UomDefinition,
): number {
  const baseQty = qty * from.factorToBase;
  return baseQty / to.factorToBase;
}

export interface PricelistRule {
  readonly basePrice: number;
  readonly discountRate: number;
  readonly taxRate: number;
}

export function computePricelistTotal(
  rule: PricelistRule,
  qty: number,
): {
  readonly subtotal: number;
  readonly tax: number;
  readonly total: number;
} {
  const unitNet = rule.basePrice * (1 - rule.discountRate);
  const subtotal = unitNet * qty;
  const tax = subtotal * rule.taxRate;
  return { subtotal, tax, total: subtotal + tax };
}

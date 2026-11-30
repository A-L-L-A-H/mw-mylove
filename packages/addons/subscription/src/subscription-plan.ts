export type BillingCycle = "monthly" | "quarterly" | "yearly";

export interface SubscriptionPlan {
  id: string;
  name: string;
  billingCycle: BillingCycle;
  priceCents: number;
  currency: string;
  active: boolean;
}

export interface SubscriptionInvoiceLine {
  planId: string;
  description: string;
  quantity: number;
  unitPriceCents: number;
  totalCents: number;
  currency: string;
  periodStart: string;
  periodEnd: string;
}

export class SubscriptionPlanError extends Error {
  constructor(
    public readonly code: "INVALID_PLAN" | "INACTIVE_PLAN",
    message: string,
  ) {
    super(message);
    this.name = "SubscriptionPlanError";
  }
}

export function createSubscriptionPlan(input: {
  id: string;
  name: string;
  billingCycle: BillingCycle;
  priceCents: number;
  currency: string;
  active?: boolean;
}): SubscriptionPlan {
  if (!input.id.trim() || !input.name.trim()) {
    throw new SubscriptionPlanError(
      "INVALID_PLAN",
      "Plan id and name are required",
    );
  }
  if (!Number.isInteger(input.priceCents) || input.priceCents < 0) {
    throw new SubscriptionPlanError(
      "INVALID_PLAN",
      "Plan priceCents must be non-negative",
    );
  }
  return {
    id: input.id,
    name: input.name,
    billingCycle: input.billingCycle,
    priceCents: input.priceCents,
    currency: input.currency,
    active: input.active ?? true,
  };
}

export function createRenewalInvoiceLine(
  plan: SubscriptionPlan,
  periodStart: string,
  periodEnd: string,
  quantity = 1,
): SubscriptionInvoiceLine {
  if (!plan.active) {
    throw new SubscriptionPlanError(
      "INACTIVE_PLAN",
      `Plan '${plan.id}' is inactive`,
    );
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new SubscriptionPlanError(
      "INVALID_PLAN",
      "Renewal quantity must be positive",
    );
  }
  return {
    planId: plan.id,
    description: `${plan.name} (${plan.billingCycle})`,
    quantity,
    unitPriceCents: plan.priceCents,
    totalCents: plan.priceCents * quantity,
    currency: plan.currency,
    periodStart,
    periodEnd,
  };
}

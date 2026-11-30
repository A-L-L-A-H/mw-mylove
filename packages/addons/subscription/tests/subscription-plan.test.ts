import { describe, expect, it } from "bun:test";

import {
  createRenewalInvoiceLine,
  createSubscriptionPlan,
  SubscriptionPlanError,
} from "../src/subscription-plan";

describe("subscription-plan", () => {
  it("stores billing cycle on the subscription plan", () => {
    const plan = createSubscriptionPlan({
      id: "plan-pro",
      name: "Pro Plan",
      billingCycle: "monthly",
      priceCents: 4900,
      currency: "USD",
    });

    expect(plan.billingCycle).toBe("monthly");
    expect(plan.priceCents).toBe(4900);
    expect(plan.active).toBe(true);
  });

  it("rejects invalid plan attributes", () => {
    expect(() =>
      createSubscriptionPlan({
        id: "",
        name: "Bad",
        billingCycle: "yearly",
        priceCents: 1000,
        currency: "USD",
      }),
    ).toThrow(SubscriptionPlanError);

    expect(() =>
      createSubscriptionPlan({
        id: "plan-neg",
        name: "Neg",
        billingCycle: "yearly",
        priceCents: -1,
        currency: "USD",
      }),
    ).toThrow(SubscriptionPlanError);
  });

  it("creates an invoice line on renewal", () => {
    const plan = createSubscriptionPlan({
      id: "plan-ent",
      name: "Enterprise",
      billingCycle: "quarterly",
      priceCents: 15000,
      currency: "USD",
    });

    const line = createRenewalInvoiceLine(plan, "2026-01-01", "2026-04-01", 2);

    expect(line.planId).toBe("plan-ent");
    expect(line.description).toBe("Enterprise (quarterly)");
    expect(line.totalCents).toBe(30000);
    expect(line.periodStart).toBe("2026-01-01");
    expect(line.periodEnd).toBe("2026-04-01");
  });

  it("rejects renewal for an inactive plan", () => {
    const plan = createSubscriptionPlan({
      id: "plan-old",
      name: "Legacy",
      billingCycle: "yearly",
      priceCents: 9900,
      currency: "USD",
      active: false,
    });

    expect(() =>
      createRenewalInvoiceLine(plan, "2026-01-01", "2027-01-01"),
    ).toThrow(SubscriptionPlanError);
  });

  it("rejects non-positive renewal quantity", () => {
    const plan = createSubscriptionPlan({
      id: "plan-std",
      name: "Standard",
      billingCycle: "monthly",
      priceCents: 1900,
      currency: "USD",
    });

    expect(() =>
      createRenewalInvoiceLine(plan, "2026-01-01", "2026-02-01", 0),
    ).toThrow(SubscriptionPlanError);
  });
});

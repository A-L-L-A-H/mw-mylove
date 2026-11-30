import { describe, expect, it } from "bun:test";
import {
  createDeliveryLinkForConfirmedOrder,
  createInvoiceLinkByPolicy,
} from "../src/sale-delivery-invoice-links.ts";

describe("sale-delivery-invoice-links", () => {
  it("W7.4 confirmed order creates delivery link", () => {
    const link = createDeliveryLinkForConfirmedOrder({
      orderId: "SO-001",
      state: "sale",
      invoicePolicy: "order",
      deliveredQty: 0,
      orderedQty: 5,
    });

    expect(link).toEqual({
      kind: "stock.picking",
      orderId: "SO-001",
      state: "assigned",
    });
  });

  it("W7.4 invoice policy creates invoice link", () => {
    const orderPolicyLink = createInvoiceLinkByPolicy({
      orderId: "SO-001",
      state: "sale",
      invoicePolicy: "order",
      deliveredQty: 0,
      orderedQty: 5,
    });
    expect(orderPolicyLink).toEqual({
      kind: "account.move",
      orderId: "SO-001",
      policy: "order",
      qtyToInvoice: 5,
    });

    const deliveryPolicyPending = createInvoiceLinkByPolicy({
      orderId: "SO-002",
      state: "sale",
      invoicePolicy: "delivery",
      deliveredQty: 0,
      orderedQty: 5,
    });
    expect(deliveryPolicyPending).toBeNull();

    const deliveryPolicyReady = createInvoiceLinkByPolicy({
      orderId: "SO-002",
      state: "sale",
      invoicePolicy: "delivery",
      deliveredQty: 3,
      orderedQty: 5,
    });
    expect(deliveryPolicyReady).toEqual({
      kind: "account.move",
      orderId: "SO-002",
      policy: "delivery",
      qtyToInvoice: 3,
    });
  });
});

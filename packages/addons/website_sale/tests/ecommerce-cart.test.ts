import { describe, expect, it } from "bun:test";

import {
  addCartLine,
  CartError,
  checkoutCart,
  createCart,
  type _CartLine,
  type PricelistItem,
} from "../src/ecommerce-cart";

const pricelist: PricelistItem[] = [
  { productId: "prod-1", priceCents: 10000, currency: "USD" },
  { productId: "prod-2", priceCents: 25000, currency: "USD" },
];

describe("ecommerce-cart", () => {
  it("cart line syncs price from pricelist", () => {
    const cart = createCart("cart-1", "USD", pricelist);
    const updated = addCartLine(cart, pricelist, "prod-1", 2);

    expect(updated.lines).toHaveLength(1);
    expect(updated.lines[0].unitPriceCents).toBe(10000);
    expect(updated.lines[0].totalCents).toBe(20000);
    expect(updated.subtotalCents).toBe(20000);
  });

  it("rejects product not in pricelist", () => {
    const cart = createCart("cart-2", "USD", pricelist);
    expect(() => addCartLine(cart, pricelist, "prod-999", 1)).toThrow(
      CartError,
    );
  });

  it("rejects currency mismatch", () => {
    const cart = createCart("cart-3", "USD", pricelist);
    const badPricelist: PricelistItem[] = [
      { productId: "prod-1", priceCents: 10000, currency: "EUR" },
    ];
    expect(() => addCartLine(cart, badPricelist, "prod-1", 1)).toThrow(
      CartError,
    );
  });

  it("increments quantity when adding same product", () => {
    const cart = createCart("cart-4", "USD", pricelist);
    let updated = addCartLine(cart, pricelist, "prod-2", 1);
    updated = addCartLine(updated, pricelist, "prod-2", 3);

    expect(updated.lines).toHaveLength(1);
    expect(updated.lines[0].quantity).toBe(4);
    expect(updated.lines[0].totalCents).toBe(100000);
  });

  it("checkout creates order with correct total", () => {
    const cart = createCart("cart-5", "USD", pricelist);
    let updated = addCartLine(cart, pricelist, "prod-1", 1);
    updated = addCartLine(updated, pricelist, "prod-2", 2);

    const order = checkoutCart(updated);

    expect(order.id).toBe("order-cart-5");
    expect(order.cartId).toBe("cart-5");
    expect(order.lines).toHaveLength(2);
    expect(order.totalCents).toBe(60000);
    expect(order.status).toBe("confirmed");
  });

  it("rejects checkout of empty cart", () => {
    const cart = createCart("cart-6", "USD", pricelist);
    expect(() => checkoutCart(cart)).toThrow(CartError);
  });

  it("rejects invalid quantity", () => {
    const cart = createCart("cart-7", "USD", pricelist);
    expect(() => addCartLine(cart, pricelist, "prod-1", 0)).toThrow(CartError);
    expect(() => addCartLine(cart, pricelist, "prod-1", -1)).toThrow(CartError);
  });
});

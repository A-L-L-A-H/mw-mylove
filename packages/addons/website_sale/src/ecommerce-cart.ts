export interface PricelistItem {
  productId: string;
  priceCents: number;
  currency: string;
}

export interface CartLine {
  productId: string;
  quantity: number;
  unitPriceCents: number;
  totalCents: number;
  currency: string;
}

export interface Cart {
  id: string;
  lines: CartLine[];
  currency: string;
  subtotalCents: number;
}

export interface Order {
  id: string;
  cartId: string;
  lines: CartLine[];
  totalCents: number;
  currency: string;
  createdAt: string;
  status: "draft" | "confirmed";
}

export class CartError extends Error {
  constructor(
    public readonly code:
      "PRODUCT_NOT_IN_PRICELIST" | "EMPTY_CART" | "INVALID_QUANTITY",
    message: string,
  ) {
    super(message);
    this.name = "CartError";
  }
}

export function createCart(
  cartId: string,
  currency: string,
  _pricelist: PricelistItem[],
): Cart {
  return {
    id: cartId,
    lines: [],
    currency,
    subtotalCents: 0,
  };
}

export function addCartLine(
  cart: Cart,
  pricelist: PricelistItem[],
  productId: string,
  quantity: number,
): Cart {
  if (!Number.isInteger(quantity) || quantity <= 0) {
    throw new CartError(
      "INVALID_QUANTITY",
      "Quantity must be a positive integer",
    );
  }
  const priceItem = pricelist.find((p) => p.productId === productId);
  if (!priceItem) {
    throw new CartError(
      "PRODUCT_NOT_IN_PRICELIST",
      `Product '${productId}' not found in pricelist`,
    );
  }
  if (priceItem.currency !== cart.currency) {
    throw new CartError(
      "PRODUCT_NOT_IN_PRICELIST",
      `Currency mismatch for product '${productId}'`,
    );
  }
  const existingLine = cart.lines.find((l) => l.productId === productId);
  const unitPriceCents = priceItem.priceCents;
  const newLines = existingLine
    ? cart.lines.map((l) =>
        l.productId === productId
          ? {
              ...l,
              quantity: l.quantity + quantity,
              totalCents: (l.quantity + quantity) * unitPriceCents,
            }
          : l,
      )
    : [
        ...cart.lines,
        {
          productId,
          quantity,
          unitPriceCents,
          totalCents: quantity * unitPriceCents,
          currency: priceItem.currency,
        },
      ];
  const subtotalCents = newLines.reduce((sum, l) => sum + l.totalCents, 0);
  return { ...cart, lines: newLines, subtotalCents };
}

export function checkoutCart(cart: Cart): Order {
  if (cart.lines.length === 0) {
    throw new CartError("EMPTY_CART", "Cannot checkout an empty cart");
  }
  return {
    id: `order-${cart.id}`,
    cartId: cart.id,
    lines: cart.lines,
    totalCents: cart.subtotalCents,
    currency: cart.currency,
    createdAt: new Date().toISOString(),
    status: "confirmed",
  };
}

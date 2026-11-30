export interface StockPolicy {
  readonly allowNegativeStock: boolean;
}

export interface StockPosition {
  readonly productId: string;
  readonly onHand: number;
  readonly reserved: number;
  readonly available: number;
  readonly version: number;
}

interface MutablePosition {
  productId: string;
  onHand: number;
  reserved: number;
  version: number;
}

export interface ReservationReceipt {
  readonly kind: "stock.reservation";
  readonly productId: string;
  readonly reservedQty: number;
  readonly position: StockPosition;
}

export class StockReservationLedger {
  private readonly positions = new Map<string, MutablePosition>();

  constructor(private readonly policy: StockPolicy) {}

  seed(productId: string, onHand: number): void {
    if (!Number.isInteger(onHand) || onHand < 0) {
      throw new Error(
        `RESERVE_SEED_QTY_INVALID: '${productId}' on-hand ${String(onHand)}`,
      );
    }
    if (this.positions.has(productId)) {
      throw new Error(`RESERVE_SEED_DUPLICATE: '${productId}' already seeded`);
    }
    this.positions.set(productId, {
      productId,
      onHand,
      reserved: 0,
      version: 0,
    });
  }

  position(productId: string): StockPosition {
    const stored = this.positions.get(productId);
    if (stored === undefined) {
      throw new Error(`RESERVE_UNKNOWN_PRODUCT: '${productId}'`);
    }
    return this.freeze(stored);
  }

  /** Check-then-commit in one synchronous step; expectedVersion adds
   * optimistic concurrency: concurrent readers cannot both win. */
  reserve(
    productId: string,
    qty: number,
    expectedVersion?: number,
  ): ReservationReceipt {
    this.assertQty(productId, qty);
    const stored = this.positions.get(productId);
    if (stored === undefined) {
      throw new Error(`RESERVE_UNKNOWN_PRODUCT: '${productId}'`);
    }
    if (expectedVersion !== undefined && stored.version !== expectedVersion) {
      throw new Error(
        `RESERVE_STALE_VERSION: '${productId}' expected ${String(expectedVersion)}, ` +
          `actual ${String(stored.version)}`,
      );
    }
    const available = stored.onHand - stored.reserved;
    if (available < qty && !this.policy.allowNegativeStock) {
      throw new Error(
        `RESERVE_NEGATIVE_STOCK: '${productId}' available ${String(available)}, ` +
          `requested ${String(qty)}`,
      );
    }
    stored.reserved += qty;
    stored.version += 1;
    return {
      kind: "stock.reservation",
      productId,
      reservedQty: qty,
      position: this.freeze(stored),
    };
  }

  release(productId: string, qty: number): StockPosition {
    this.assertQty(productId, qty);
    const stored = this.positions.get(productId);
    if (stored === undefined) {
      throw new Error(`RESERVE_UNKNOWN_PRODUCT: '${productId}'`);
    }
    if (stored.reserved < qty) {
      throw new Error(
        `RESERVE_RELEASE_EXCESS: '${productId}' reserved ${String(stored.reserved)}, ` +
          `release ${String(qty)}`,
      );
    }
    stored.reserved -= qty;
    stored.version += 1;
    return this.freeze(stored);
  }

  private assertQty(productId: string, qty: number): void {
    if (!Number.isInteger(qty) || qty <= 0) {
      throw new Error(
        `RESERVE_QTY_INVALID: '${productId}' qty ${String(qty)}`,
      );
    }
  }

  private freeze(stored: MutablePosition): StockPosition {
    return {
      productId: stored.productId,
      onHand: stored.onHand,
      reserved: stored.reserved,
      available: stored.onHand - stored.reserved,
      version: stored.version,
    };
  }
}

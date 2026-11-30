export interface RentalAsset {
  id: string;
  availableUnits: number;
  dailyRateCents: number;
  lateFeePerDayCents: number;
}

export interface RentalOrder {
  id: string;
  assetId: string;
  quantity: number;
  startDate: string;
  dueDate: string;
  returnedDate?: string;
  baseTotalCents: number;
  lateFeeCents: number;
  status: "quoted" | "returned";
}

export class RentalOrderError extends Error {
  constructor(
    public readonly code:
      "ASSET_UNAVAILABLE" | "INVALID_DATES" | "ALREADY_RETURNED",
    message: string,
  ) {
    super(message);
    this.name = "RentalOrderError";
  }
}

function diffDays(startIso: string, endIso: string): number {
  const start = Date.parse(startIso);
  const end = Date.parse(endIso);
  if (Number.isNaN(start) || Number.isNaN(end)) {
    throw new RentalOrderError("INVALID_DATES", "Invalid ISO date");
  }
  return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
}

export function createRentalQuote(
  orderId: string,
  asset: RentalAsset,
  quantity: number,
  startDate: string,
  dueDate: string,
): RentalOrder {
  if (quantity <= 0 || quantity > asset.availableUnits) {
    throw new RentalOrderError(
      "ASSET_UNAVAILABLE",
      `Asset '${asset.id}' unavailable`,
    );
  }
  const days = diffDays(startDate, dueDate);
  if (days <= 0) {
    throw new RentalOrderError(
      "INVALID_DATES",
      "Due date must be after start date",
    );
  }
  return {
    id: orderId,
    assetId: asset.id,
    quantity,
    startDate,
    dueDate,
    baseTotalCents: days * asset.dailyRateCents * quantity,
    lateFeeCents: 0,
    status: "quoted",
  };
}

export function recordRentalReturn(
  order: RentalOrder,
  asset: RentalAsset,
  returnedDate: string,
): RentalOrder {
  if (order.status === "returned") {
    throw new RentalOrderError(
      "ALREADY_RETURNED",
      `Order '${order.id}' already returned`,
    );
  }
  const lateDays = Math.max(0, diffDays(order.dueDate, returnedDate));
  const lateFeeCents = lateDays * asset.lateFeePerDayCents * order.quantity;
  return {
    ...order,
    returnedDate,
    lateFeeCents,
    status: "returned",
  };
}

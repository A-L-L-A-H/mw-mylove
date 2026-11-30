export type CarrierServiceLevel = "standard" | "express" | "same_day";

export type TrackingState = "pending" | "in_transit" | "delivered";

export interface CarrierRateQuote {
  readonly kind: "carrier.rate.quote";
  readonly carrier: string;
  readonly serviceLevel: CarrierServiceLevel;
  readonly amount: number;
  readonly currency: string;
}

export interface CarrierLabel {
  readonly kind: "carrier.label";
  readonly carrier: string;
  readonly trackingNumber: string;
  readonly format: "pdf" | "zpl";
}

export interface CarrierTrackingEvent {
  readonly kind: "carrier.tracking.event";
  readonly trackingNumber: string;
  readonly state: TrackingState;
  readonly timestamp: string;
}

export interface ShipmentRequest {
  readonly kind: "carrier.shipment.request";
  readonly originPostal: string;
  readonly destinationPostal: string;
  readonly weightGrams: number;
  readonly serviceLevel: CarrierServiceLevel;
}

export interface CarrierContract {
  readonly kind: "carrier.contract";
  readonly carrier: string;
  readonly rate: (request: ShipmentRequest) => CarrierRateQuote;
  readonly label: (request: ShipmentRequest) => CarrierLabel;
  readonly tracking: (trackingNumber: string) => CarrierTrackingEvent;
}

function assertPositiveWeight(weightGrams: number): void {
  if (!Number.isFinite(weightGrams) || weightGrams <= 0) {
    throw new Error("CARRIER_WEIGHT_INVALID");
  }
}

/**
 * Build a carrier contract that declares rate quoting, label generation, and
 * tracking lookup operations.
 */
export function createCarrierContract(carrier: string): CarrierContract {
  const rate = (request: ShipmentRequest): CarrierRateQuote => {
    assertPositiveWeight(request.weightGrams);
    const multiplier = request.serviceLevel === "express" ? 2 : 1;
    return Object.freeze({
      kind: "carrier.rate.quote",
      carrier,
      serviceLevel: request.serviceLevel,
      amount: Math.ceil(request.weightGrams / 1000) * 10_000 * multiplier,
      currency: "IDR",
    });
  };
  const label = (request: ShipmentRequest): CarrierLabel => {
    assertPositiveWeight(request.weightGrams);
    const route = `${request.originPostal}-${request.destinationPostal}`;
    return Object.freeze({
      kind: "carrier.label",
      carrier,
      trackingNumber: `${carrier.toUpperCase()}-${route}`,
      format: "pdf",
    });
  };
  const tracking = (trackingNumber: string): CarrierTrackingEvent => {
    if (trackingNumber.trim().length === 0) {
      throw new Error("CARRIER_TRACKING_NUMBER_REQUIRED");
    }
    return Object.freeze({
      kind: "carrier.tracking.event",
      trackingNumber,
      state: "in_transit",
      timestamp: new Date().toISOString(),
    });
  };
  return Object.freeze({
    kind: "carrier.contract",
    carrier,
    rate,
    label,
    tracking,
  });
}

import { describe, expect, it } from "bun:test";
import {
  createCarrierContract,
  type ShipmentRequest,
} from "../src/carrier-contract";

const shipment: ShipmentRequest = {
  kind: "carrier.shipment.request",
  originPostal: "10110",
  destinationPostal: "40111",
  weightGrams: 1500,
  serviceLevel: "express",
};

describe("carrier contract", () => {
  it("declares rate label and tracking operations", () => {
    const contract = createCarrierContract("jne");
    expect(typeof contract.rate).toBe("function");
    expect(typeof contract.label).toBe("function");
    expect(typeof contract.tracking).toBe("function");
  });

  it("computes a rate quote from weight and service level", () => {
    const contract = createCarrierContract("jne");
    const quote = contract.rate(shipment);
    expect(quote.amount).toBe(40_000);
    expect(quote.currency).toBe("IDR");
  });

  it("generates a label with tracking number", () => {
    const contract = createCarrierContract("jne");
    const label = contract.label(shipment);
    expect(label.trackingNumber).toBe("JNE-10110-40111");
    expect(label.format).toBe("pdf");
  });

  it("returns tracking event for a tracking number", () => {
    const contract = createCarrierContract("jne");
    const event = contract.tracking("JNE-10110-40111");
    expect(event.state).toBe("in_transit");
  });

  it("rejects non-positive weight and empty tracking number", () => {
    const contract = createCarrierContract("jne");
    expect(() => contract.rate({ ...shipment, weightGrams: 0 })).toThrow(
      "CARRIER_WEIGHT_INVALID",
    );
    expect(() => contract.tracking(" ")).toThrow(
      "CARRIER_TRACKING_NUMBER_REQUIRED",
    );
  });
});

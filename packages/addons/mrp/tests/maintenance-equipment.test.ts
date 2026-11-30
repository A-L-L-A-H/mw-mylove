import { describe, expect, it } from "bun:test";
import {
  MaintenanceEquipmentError,
  createEquipment,
  schedulePreventiveRequest,
} from "../src/maintenance-equipment";

describe("maintenance-equipment", () => {
  it("links equipment to an asset", () => {
    const assets = [{ id: "asset-1", name: "Press" }];
    const equipment = createEquipment(
      { id: "eq-1", name: "Hydraulic press", assetId: "asset-1" },
      assets,
    );
    expect(equipment.assetId).toBe("asset-1");
  });

  it("rejects equipment linked to an unknown asset", () => {
    expect(() =>
      createEquipment({ id: "eq-2", name: "Press", assetId: "missing" }, []),
    ).toThrow(MaintenanceEquipmentError);
  });

  it("schedules a preventive request from the interval", () => {
    const equipment = createEquipment(
      {
        id: "eq-3",
        name: "Pump",
        assetId: "asset-1",
        preventiveIntervalDays: 30,
      },
      [{ id: "asset-1", name: "Pump station" }],
    );
    const request = schedulePreventiveRequest(
      equipment,
      new Date(Date.UTC(2026, 0, 1)),
    );
    expect(request).not.toBeNull();
    expect(request?.dueDate).toBe("2026-01-31T00:00:00.000Z");
  });

  it("returns null when preventive scheduling is not configured", () => {
    const equipment = createEquipment({ id: "eq-4", name: "Pump" }, []);
    expect(
      schedulePreventiveRequest(equipment, new Date(Date.UTC(2026, 0, 1))),
    ).toBeNull();
  });

  it("rejects an invalid preventive interval", () => {
    expect(() =>
      createEquipment(
        {
          id: "eq-5",
          name: "Pump",
          assetId: "asset-1",
          preventiveIntervalDays: 0,
        },
        [{ id: "asset-1", name: "Pump station" }],
      ),
    ).toThrow(MaintenanceEquipmentError);
  });
});

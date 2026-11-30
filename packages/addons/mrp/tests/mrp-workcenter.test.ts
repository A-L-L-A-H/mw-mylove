import { describe, expect, it } from "bun:test";
import {
  WorkCenterError,
  createRoutingOperation,
  createWorkCenter,
} from "../src/mrp-workcenter";

describe("mrp-workcenter", () => {
  it("stores capacity", () => {
    const workCenter = createWorkCenter({
      id: "wc-1",
      name: "Assembly",
      capacityPerHour: 12,
    });
    expect(workCenter.capacityPerHour).toBe(12);
  });

  it("rejects invalid capacity", () => {
    expect(() =>
      createWorkCenter({
        id: "wc-2",
        name: "Assembly",
        capacityPerHour: 0,
      }),
    ).toThrow(WorkCenterError);
  });

  it("links a routing operation to a work center", () => {
    const workCenters = [
      createWorkCenter({
        id: "wc-1",
        name: "Assembly",
        capacityPerHour: 12,
      }),
    ];
    const operation = createRoutingOperation(
      {
        id: "op-1",
        sequence: 1,
        workCenterId: "wc-1",
        durationMinutes: 30,
      },
      workCenters,
    );
    expect(operation.workCenterId).toBe("wc-1");
    expect(operation.sequence).toBe(1);
  });

  it("rejects a routing operation with an unknown work center", () => {
    expect(() =>
      createRoutingOperation(
        {
          id: "op-2",
          sequence: 1,
          workCenterId: "missing",
          durationMinutes: 30,
        },
        [],
      ),
    ).toThrow(WorkCenterError);
  });

  it("rejects invalid routing operation values", () => {
    expect(() =>
      createRoutingOperation(
        {
          id: "op-3",
          sequence: 0,
          workCenterId: "wc-1",
          durationMinutes: 30,
        },
        [
          {
            id: "wc-1",
            name: "Assembly",
            capacityPerHour: 12,
          },
        ],
      ),
    ).toThrow(WorkCenterError);
  });
});

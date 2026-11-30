import { describe, expect, it } from "bun:test";
import {
  buildLocationTree,
  deriveLocationPath,
  linkWarehouseLocations,
  type StockLocation,
  type StockWarehouse,
} from "../src/stock-location";

const locations: readonly StockLocation[] = [
  { kind: "stock.location", id: "LOC-ALL", code: "WH", parentId: null },
  {
    kind: "stock.location",
    id: "LOC-INPUT",
    code: "IN",
    parentId: "LOC-ALL",
  },
  {
    kind: "stock.location",
    id: "LOC-SHELF",
    code: "SH1",
    parentId: "LOC-INPUT",
  },
];

const warehouse: StockWarehouse = {
  kind: "stock.warehouse",
  id: "WH-1",
  viewLocationId: "LOC-ALL",
  inputLocationId: "LOC-INPUT",
  outputLocationId: "LOC-SHELF",
};

describe("stock location", () => {
  it("location tree derives from parent path", () => {
    const tree = buildLocationTree(locations);

    expect(tree).toHaveLength(3);
    const paths = new Map(tree.map((node) => [node.id, node.path]));
    expect(paths.get("LOC-ALL")).toBe("WH");
    expect(paths.get("LOC-INPUT")).toBe("WH/IN");
    expect(paths.get("LOC-SHELF")).toBe("WH/IN/SH1");
    expect(deriveLocationPath("SH2", "WH/IN")).toBe("WH/IN/SH2");
    expect(deriveLocationPath("WH", null)).toBe("WH");
  });

  it("rejects empty and slash-bearing codes", () => {
    expect(() => deriveLocationPath("", null)).toThrow("LOC_CODE_REQUIRED");
    expect(() => deriveLocationPath("A/B", "WH")).toThrow("LOC_CODE_INVALID");
  });

  it("rejects missing parent and cycles", () => {
    expect(() =>
      buildLocationTree([
        { kind: "stock.location", id: "X", code: "X", parentId: "GONE" },
      ]),
    ).toThrow("LOC_PARENT_MISSING");

    expect(() =>
      buildLocationTree([
        { kind: "stock.location", id: "X", code: "X", parentId: "Y" },
        { kind: "stock.location", id: "Y", code: "Y", parentId: "X" },
      ]),
    ).toThrow("LOC_CYCLE");
  });

  it("warehouse links to locations", () => {
    const link = linkWarehouseLocations(locations, warehouse);

    expect(link.warehouseId).toBe("WH-1");
    expect(link.locationIds).toEqual(["LOC-ALL", "LOC-INPUT", "LOC-SHELF"]);
  });

  it("rejects warehouse referencing unknown location", () => {
    expect(() =>
      linkWarehouseLocations(locations, {
        ...warehouse,
        outputLocationId: "LOC-GHOST",
      }),
    ).toThrow("WAREHOUSE_LOCATION_MISSING");
  });
});

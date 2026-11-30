export interface StockLocation {
  readonly kind: "stock.location";
  readonly id: string;
  readonly code: string;
  readonly parentId: string | null;
}

export interface LocatedNode extends StockLocation {
  readonly path: string;
}

export interface StockWarehouse {
  readonly kind: "stock.warehouse";
  readonly id: string;
  readonly viewLocationId: string;
  readonly inputLocationId: string;
  readonly outputLocationId: string;
}

export interface WarehouseLink {
  readonly warehouseId: string;
  readonly locationIds: readonly string[];
}

export function deriveLocationPath(
  code: string,
  parentPath: string | null,
): string {
  if (code.length === 0) {
    throw new Error("LOC_CODE_REQUIRED: location code is empty");
  }
  if (code.includes("/")) {
    throw new Error(`LOC_CODE_INVALID: '${code}' must not contain '/'`);
  }
  return parentPath === null ? code : `${parentPath}/${code}`;
}

export function buildLocationTree(
  locations: readonly StockLocation[],
): readonly LocatedNode[] {
  const byId = new Map<string, StockLocation>(
    locations.map((location) => [location.id, location]),
  );
  if (byId.size !== locations.length) {
    throw new Error("LOC_DUPLICATE_ID: duplicate location id in tree");
  }

  const resolve = (location: StockLocation, trail: Set<string>): string => {
    if (location.parentId === null) {
      return deriveLocationPath(location.code, null);
    }
    if (trail.has(location.id)) {
      throw new Error(`LOC_CYCLE: '${location.id}' revisits itself`);
    }
    trail.add(location.id);
    const parent = byId.get(location.parentId);
    if (parent === undefined) {
      throw new Error(
        `LOC_PARENT_MISSING: parent '${location.parentId}' not found`,
      );
    }
    const parentPath = resolve(parent, trail);
    return deriveLocationPath(location.code, parentPath);
  };

  return locations.map((location) => ({
    ...location,
    path: resolve(location, new Set<string>()),
  }));
}

export function linkWarehouseLocations(
  locations: readonly StockLocation[],
  warehouse: StockWarehouse,
): WarehouseLink {
  const known = new Set(locations.map((location) => location.id));
  const required = [
    warehouse.viewLocationId,
    warehouse.inputLocationId,
    warehouse.outputLocationId,
  ];
  const missing = required.filter((id) => !known.has(id));
  if (missing.length > 0) {
    throw new Error(
      `WAREHOUSE_LOCATION_MISSING: '${warehouse.id}' references ` +
        `unknown locations ${missing.join(", ")}`,
    );
  }
  if (new Set(required).size !== required.length) {
    throw new Error(
      `WAREHOUSE_LOCATION_DUPLICATE: '${warehouse.id}' reuses a location`,
    );
  }
  return { warehouseId: warehouse.id, locationIds: required };
}

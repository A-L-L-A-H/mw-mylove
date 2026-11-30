export type BomErrorCode =
  "INVALID_BOM_QUANTITY" | "BOM_NOT_FOUND" | "BOM_CYCLE";

export class BomError extends Error {
  readonly code: BomErrorCode;

  constructor(code: BomErrorCode, message: string) {
    super(message);
    this.name = "BomError";
    this.code = code;
  }
}

export interface BomComponent {
  readonly productId: string;
  readonly quantity: number;
}

export interface BillOfMaterials {
  readonly productId: string;
  readonly components: readonly BomComponent[];
}

export interface ExpandedBomComponent extends BomComponent {
  readonly path: readonly string[];
  readonly depth: number;
}

export function createBom(bom: BillOfMaterials): BillOfMaterials {
  for (const component of bom.components) {
    if (!Number.isFinite(component.quantity) || component.quantity <= 0) {
      throw new BomError(
        "INVALID_BOM_QUANTITY",
        `Component '${component.productId}' has invalid quantity '${String(component.quantity)}'`,
      );
    }
  }
  return bom;
}

function expandFromBom(
  bom: BillOfMaterials,
  bomsByProduct: ReadonlyMap<string, BillOfMaterials>,
  multiplier: number,
  path: readonly string[],
  depth: number,
  activeProducts: ReadonlySet<string>,
  expanded: ExpandedBomComponent[],
): void {
  const nextActiveProducts = new Set([...activeProducts, bom.productId]);
  for (const component of bom.components) {
    const quantity = component.quantity * multiplier;
    expanded.push({
      productId: component.productId,
      quantity,
      path: [...path, component.productId],
      depth,
    });
    const childBom = bomsByProduct.get(component.productId);
    if (!childBom) {
      continue;
    }
    if (nextActiveProducts.has(component.productId)) {
      throw new BomError(
        "BOM_CYCLE",
        `BOM cycle detected at product '${component.productId}'`,
      );
    }
    expandFromBom(
      childBom,
      bomsByProduct,
      quantity,
      [...path, component.productId],
      depth + 1,
      nextActiveProducts,
      expanded,
    );
  }
}

export function expandBom(
  boms: readonly BillOfMaterials[],
  productId: string,
): readonly ExpandedBomComponent[] {
  const bomsByProduct = new Map(
    boms.map((bom) => [bom.productId, bom] as const),
  );
  const rootBom = bomsByProduct.get(productId);
  if (!rootBom) {
    throw new BomError("BOM_NOT_FOUND", `BOM not found for '${productId}'`);
  }
  const expanded: ExpandedBomComponent[] = [];
  expandFromBom(
    rootBom,
    bomsByProduct,
    1,
    [productId],
    1,
    new Set([productId]),
    expanded,
  );
  return expanded;
}

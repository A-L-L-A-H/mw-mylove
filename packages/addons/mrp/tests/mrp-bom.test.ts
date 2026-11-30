import { describe, expect, it } from "bun:test";
import { BomError, createBom, expandBom } from "../src/mrp-bom";

describe("mrp-bom", () => {
  it("lists components and quantities", () => {
    const bom = createBom({
      productId: "bike",
      components: [
        { productId: "frame", quantity: 1 },
        { productId: "wheel", quantity: 2 },
      ],
    });
    expect(bom.components).toEqual([
      { productId: "frame", quantity: 1 },
      { productId: "wheel", quantity: 2 },
    ]);
  });

  it("rejects non-positive and non-finite quantities", () => {
    expect(() =>
      createBom({
        productId: "bike",
        components: [{ productId: "frame", quantity: 0 }],
      }),
    ).toThrow(BomError);
    expect(() =>
      createBom({
        productId: "bike",
        components: [
          { productId: "frame", quantity: Number.POSITIVE_INFINITY },
        ],
      }),
    ).toThrow(BomError);
  });

  it("expands a multi-level BOM recursively", () => {
    const boms = [
      createBom({
        productId: "bike",
        components: [
          { productId: "frame", quantity: 1 },
          { productId: "wheel", quantity: 2 },
        ],
      }),
      createBom({
        productId: "wheel",
        components: [
          { productId: "rim", quantity: 1 },
          { productId: "tire", quantity: 1 },
        ],
      }),
    ];
    expect(expandBom(boms, "bike")).toEqual([
      { productId: "frame", quantity: 1, path: ["bike", "frame"], depth: 1 },
      { productId: "wheel", quantity: 2, path: ["bike", "wheel"], depth: 1 },
      {
        productId: "rim",
        quantity: 2,
        path: ["bike", "wheel", "rim"],
        depth: 2,
      },
      {
        productId: "tire",
        quantity: 2,
        path: ["bike", "wheel", "tire"],
        depth: 2,
      },
    ]);
  });

  it("rejects cycles in a multi-level BOM", () => {
    const boms = [
      createBom({
        productId: "assembly",
        components: [{ productId: "part", quantity: 1 }],
      }),
      createBom({
        productId: "part",
        components: [{ productId: "assembly", quantity: 1 }],
      }),
    ];
    expect(() => expandBom(boms, "assembly")).toThrow(BomError);
  });

  it("rejects an unknown root BOM", () => {
    expect(() => expandBom([], "missing")).toThrow(BomError);
  });
});

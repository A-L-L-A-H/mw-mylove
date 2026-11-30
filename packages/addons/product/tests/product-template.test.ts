import { describe, expect, it } from "bun:test";
import {
  ProductTemplateError,
  createProductTemplate,
} from "../src/product-template";

describe("product-template", () => {
  it("stores variants and validates required variant attributes", () => {
    const tpl = createProductTemplate({
      id: "tpl-1",
      name: "T-Shirt",
      attributeNames: ["size", "color"],
      variants: [
        { sku: "TS-M-BLK", attributes: { size: "M", color: "black" } },
      ],
    });
    expect(tpl.variants).toHaveLength(1);

    expect(() =>
      createProductTemplate({
        id: "tpl-2",
        name: "T-Shirt",
        attributeNames: ["size", "color"],
        variants: [{ sku: "TS-M", attributes: { size: "M" } }],
      }),
    ).toThrow(ProductTemplateError);
  });
});

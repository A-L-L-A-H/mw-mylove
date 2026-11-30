export class ProductTemplateError extends Error {
  readonly code: "INVALID_VARIANT_ATTRIBUTE";

  constructor(code: "INVALID_VARIANT_ATTRIBUTE", message: string) {
    super(message);
    this.name = "ProductTemplateError";
    this.code = code;
  }
}

export interface ProductVariant {
  readonly sku: string;
  readonly attributes: Readonly<Record<string, string>>;
}

export interface ProductTemplate {
  readonly id: string;
  readonly name: string;
  readonly attributeNames: readonly string[];
  readonly variants: readonly ProductVariant[];
}

export function createProductTemplate(
  template: ProductTemplate,
): ProductTemplate {
  for (const variant of template.variants) {
    for (const attr of template.attributeNames) {
      if (!variant.attributes[attr]) {
        throw new ProductTemplateError(
          "INVALID_VARIANT_ATTRIBUTE",
          `Variant '${variant.sku}' missing attribute '${attr}'`,
        );
      }
    }
  }
  return template;
}

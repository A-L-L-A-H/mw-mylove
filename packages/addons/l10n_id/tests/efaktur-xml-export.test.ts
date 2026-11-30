import { describe, expect, it } from "bun:test";
import {
  EFACTUR_SCHEMA_FIXTURE,
  generateEfakturXml,
  type EfakturDocument,
  type EfakturEffective202401,
  type EfakturLine,
  type EfakturSchemaFixture,
  type MappedProductCode,
  type MappedUomCode,
} from "../src/efaktur-xml-export";

const seller: EfakturDocument["seller"] = {
  id: "SELLER-1",
  npwp: "01.234.567.8-901.000",
  name: 'Seller & Co <"T"',
  pkpStatus: "pkp",
};

const buyer: EfakturDocument["buyer"] = {
  id: "BUYER-1",
  npwp: "02.345.678.9-012.000",
  name: "PT Pembeli",
  pkpStatus: "pkp",
};

const productCode: MappedProductCode = {
  kind: "efaktur.product.code",
  productId: "PROD-1",
  code: "EFC-PROD-1",
};

const uomCode: MappedUomCode = {
  kind: "efaktur.uom.code",
  uomId: "UOM-1",
  code: "KGM",
};

const line: EfakturLine = {
  id: "LINE-1",
  product: productCode,
  uom: uomCode,
  quantity: 2,
  unitPrice: 100,
  taxRate: 0.11,
};

const document: EfakturDocument = {
  kind: "efaktur.document",
  id: "INV-2024-0001",
  invoiceDate: "2024-06-01",
  seller,
  buyer,
  lines: [line],
  taxTotal: 22,
  grandTotal: 222,
};

const fixture: EfakturSchemaFixture = EFACTUR_SCHEMA_FIXTURE;

function expectedXml(): string {
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<faktur schemaVersion="2024.1">',
    "  <invoiceDate>2024-06-01</invoiceDate>",
    '  <seller npwp="012345678901000">Seller &amp; Co &lt;&quot;T&quot;</seller>',
    '  <buyer npwp="023456789012000">PT Pembeli</buyer>',
    "  <line productCode=\"EFC-PROD-1\" uomCode=\"KGM\" quantity=\"2\" " +
      'unitPrice="100" taxRate="0.11" />',
    "  <taxTotal>22</taxTotal>",
    "  <grandTotal>222</grandTotal>",
    "</faktur>",
    "",
  ].join("\n");
}

describe("efaktur xml export", () => {
  it("emits XML matching the schema fixture", () => {
    const output = generateEfakturXml(document, fixture);

    expect(output).toBe(expectedXml());
  });

  it("maps product and UoM codes into line attributes", () => {
    const output = generateEfakturXml(document, fixture);

    expect(output).toContain('productCode="EFC-PROD-1"');
    expect(output).toContain('uomCode="KGM"');
  });

  it("rejects an absent effective-date schema version", () => {
    expect(() =>
      generateEfakturXml(document, { ...fixture, effectiveTo: null }),
    ).toThrow("EFACTUR_SCHEMA_EFFECTIVE_TO_REQUIRED");
  });

  it("rejects an invoice date outside the schema effective period", () => {
    expect(() =>
      generateEfakturXml({ ...document, invoiceDate: "2023-12-31" }, fixture),
    ).toThrow("EFACTUR_SCHEMA_EFFECTIVE_PERIOD");
  });

  it("uses an in-memory schema fixture with effective-date ownership", () => {
    expect(fixture.effectiveFrom).toBe("2024-01-01");
    expect(fixture.effectiveTo).toBe("2024-12-31");
    expect(fixture.schemaVersion).toBe("2024.1");
  });

  it("exposes the effective-dated schema version type", () => {
    const effective: EfakturEffective202401 = "2024.1";
    expect(effective).toBe(fixture.schemaVersion);
  });
});

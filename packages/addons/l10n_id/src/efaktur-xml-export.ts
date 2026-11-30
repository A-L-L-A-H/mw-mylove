export type EfakturEffective202401 = "2024.1";

export interface EfakturParty {
  readonly id: string;
  readonly npwp: string;
  readonly name: string;
  readonly pkpStatus: "pkp" | "non_pkp";
}

export interface MappedProductCode {
  readonly kind: "efaktur.product.code";
  readonly productId: string;
  readonly code: string;
}

export interface MappedUomCode {
  readonly kind: "efaktur.uom.code";
  readonly uomId: string;
  readonly code: string;
}

export interface EfakturLine {
  readonly id: string;
  readonly product: MappedProductCode;
  readonly uom: MappedUomCode;
  readonly quantity: number;
  readonly unitPrice: number;
  readonly taxRate: number;
}

export interface EfakturDocument {
  readonly kind: "efaktur.document";
  readonly id: string;
  readonly invoiceDate: string;
  readonly seller: EfakturParty;
  readonly buyer: EfakturParty;
  readonly lines: readonly EfakturLine[];
  readonly taxTotal: number;
  readonly grandTotal: number;
}

export interface EfakturSchemaFixture {
  readonly kind: "efaktur.schema.fixture";
  readonly schemaVersion: EfakturEffective202401;
  readonly effectiveFrom: string;
  readonly effectiveTo: string | null;
}

export const EFACTUR_SCHEMA_FIXTURE: EfakturSchemaFixture = {
  kind: "efaktur.schema.fixture",
  schemaVersion: "2024.1",
  effectiveFrom: "2024-01-01",
  effectiveTo: "2024-12-31",
};

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function normalizeNpwp(npwp: string): string {
  return npwp.replaceAll(/\D/g, "");
}

function assertIsoDate(value: string, code: string): void {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new Error(`${code}: '${value}'`);
  }
}

function assertSchemaPeriod(
  document: EfakturDocument,
  fixture: EfakturSchemaFixture,
): void {
  if (fixture.effectiveTo === null) {
    throw new Error("EFACTUR_SCHEMA_EFFECTIVE_TO_REQUIRED");
  }
  assertIsoDate(fixture.effectiveFrom, "EFACTUR_SCHEMA_EFFECTIVE_FROM_INVALID");
  assertIsoDate(fixture.effectiveTo, "EFACTUR_SCHEMA_EFFECTIVE_TO_INVALID");
  assertIsoDate(document.invoiceDate, "EFACTUR_INVOICE_DATE_INVALID");
  if (
    document.invoiceDate < fixture.effectiveFrom ||
    document.invoiceDate > fixture.effectiveTo
  ) {
    throw new Error("EFACTUR_SCHEMA_EFFECTIVE_PERIOD");
  }
}

function renderParty(tag: "seller" | "buyer", party: EfakturParty): string {
  const npwp = escapeXml(normalizeNpwp(party.npwp));
  const name = escapeXml(party.name);
  return `  <${tag} npwp="${npwp}">${name}</${tag}>`;
}

function renderLine(line: EfakturLine): string {
  return [
    "  <line",
    `productCode="${escapeXml(line.product.code)}"`,
    `uomCode="${escapeXml(line.uom.code)}"`,
    `quantity="${String(line.quantity)}"`,
    `unitPrice="${String(line.unitPrice)}"`,
    `taxRate="${String(line.taxRate)}"`,
    "/>",
  ].join(" ");
}

/** Renders the effective-dated e-Faktur XML body with mapped product and UoM codes. */
export function generateEfakturXml(
  document: EfakturDocument,
  fixture: EfakturSchemaFixture,
): string {
  assertSchemaPeriod(document, fixture);
  const lines = document.lines.map((entry) => renderLine(entry)).join("\n");
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<faktur schemaVersion="${escapeXml(fixture.schemaVersion)}">`,
    `  <invoiceDate>${escapeXml(document.invoiceDate)}</invoiceDate>`,
    renderParty("seller", document.seller),
    renderParty("buyer", document.buyer),
    lines,
    `  <taxTotal>${String(document.taxTotal)}</taxTotal>`,
    `  <grandTotal>${String(document.grandTotal)}</grandTotal>`,
    "</faktur>",
    "",
  ].join("\n");
}

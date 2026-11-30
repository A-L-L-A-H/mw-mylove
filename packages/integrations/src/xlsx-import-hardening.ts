export interface XlsxSheetInput {
  readonly kind: "xlsx.sheet.input";
  readonly headers: readonly string[];
  readonly rows: readonly (readonly string[])[];
}

export interface XlsxHeaderMapping {
  readonly kind: "xlsx.header.mapping";
  readonly source: string;
  readonly target: string;
}

export interface XlsxImportPolicy {
  readonly kind: "xlsx.import.policy";
  readonly mappings: readonly XlsxHeaderMapping[];
  readonly maxRows: number;
}

export interface XlsxImportValidation {
  readonly kind: "xlsx.import.validation";
  readonly acceptedTargets: readonly string[];
  readonly rowCount: number;
}

function validateHeaders(
  sheet: XlsxSheetInput,
  policy: XlsxImportPolicy,
): string[] {
  const available = new Set(sheet.headers.map((header) => header.trim()));
  const missing: string[] = [];
  for (const mapping of policy.mappings) {
    if (!available.has(mapping.source)) {
      missing.push(mapping.source);
    }
  }
  return missing;
}

/**
 * Validate the workbook header mapping and enforce the configured row-count
 * limit before any import work begins.
 */
export function validateXlsxImport(
  sheet: XlsxSheetInput,
  policy: XlsxImportPolicy,
): XlsxImportValidation {
  if (policy.maxRows <= 0) {
    throw new Error("XLSX_ROW_LIMIT_INVALID");
  }
  const missing = validateHeaders(sheet, policy);
  if (missing.length > 0) {
    throw new Error(`XLSX_HEADER_MAPPING_INVALID: ${missing.join(",")}`);
  }
  if (sheet.rows.length > policy.maxRows) {
    throw new Error("XLSX_ROW_LIMIT_EXCEEDED");
  }
  return Object.freeze({
    kind: "xlsx.import.validation",
    acceptedTargets: Object.freeze(
      policy.mappings.map((mapping) => mapping.target),
    ),
    rowCount: sheet.rows.length,
  });
}

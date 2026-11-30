export interface LocalizedAccount {
  readonly kind: "l10n.account";
  readonly externalId: string;
  readonly code: string;
  readonly name: string;
}

export interface LocalizedTax {
  readonly kind: "l10n.tax";
  readonly externalId: string;
  readonly rate: number;
  readonly effectiveFrom: string;
  readonly effectiveTo: string | null;
}

function assertExternalId(externalId: string): void {
  if (!/^[a-z0-9_]+$/.test(externalId)) {
    throw new Error(`L10N_EXTERNAL_ID_INVALID: '${externalId}'`);
  }
}

/** Loads chart rows into an external-id index; duplicate ids are rejected. */
export function loadChartOfAccounts(
  rows: readonly LocalizedAccount[],
): ReadonlyMap<string, LocalizedAccount> {
  const index = new Map<string, LocalizedAccount>();
  for (const row of rows) {
    assertExternalId(row.externalId);
    if (index.has(row.externalId)) {
      throw new Error(
        `L10N_ACCOUNT_DUPLICATE: '${row.externalId}'`,
      );
    }
    if (row.code.length === 0) {
      throw new Error(`L10N_ACCOUNT_CODE_REQUIRED: '${row.externalId}'`);
    }
    index.set(row.externalId, row);
  }
  return index;
}

/** Tax rows must own an effective-from date; later rows supersede earlier
 * rows for the same external id. */
export function loadTaxRows(
  rows: readonly LocalizedTax[],
): ReadonlyMap<string, LocalizedTax> {
  const index = new Map<string, LocalizedTax>();
  for (const row of rows) {
    assertExternalId(row.externalId);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.effectiveFrom)) {
      throw new Error(
        `L10N_TAX_EFFECTIVE_FROM_INVALID: '${row.externalId}' ` +
          `'${row.effectiveFrom}'`,
      );
    }
    if (
      row.effectiveTo !== null &&
      !/^\d{4}-\d{2}-\d{2}$/.test(row.effectiveTo)
    ) {
      throw new Error(
        `L10N_TAX_EFFECTIVE_TO_INVALID: '${row.externalId}' ` +
          `'${row.effectiveTo}'`,
      );
    }
    if (!Number.isFinite(row.rate) || row.rate < 0) {
      throw new Error(`L10N_TAX_RATE_INVALID: '${row.externalId}'`);
    }
    const current = index.get(row.externalId);
    if (
      current !== undefined &&
      row.effectiveFrom <= current.effectiveFrom
    ) {
      throw new Error(
        `L10N_TAX_EFFECTIVE_ORDER: '${row.externalId}' ` +
          `'${row.effectiveFrom}' not after '${current.effectiveFrom}'`,
      );
    }
    index.set(row.externalId, row);
  }
  return index;
}

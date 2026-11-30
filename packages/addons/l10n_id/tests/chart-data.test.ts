import { describe, expect, it } from "bun:test";
import {
  loadChartOfAccounts,
  loadTaxRows,
  type LocalizedAccount,
  type LocalizedTax,
} from "../src/l10n-id-chart-data";

const accounts: readonly LocalizedAccount[] = [
  {
    kind: "l10n.account",
    externalId: "l10n_id_cash",
    code: "1010",
    name: "Kas",
  },
  {
    kind: "l10n.account",
    externalId: "l10n_id_sales",
    code: "4010",
    name: "Penjualan",
  },
];

const taxes: readonly LocalizedTax[] = [
  {
    kind: "l10n.tax",
    externalId: "l10n_id_ppn",
    rate: 0.11,
    effectiveFrom: "2022-04-01",
    effectiveTo: null,
  },
  {
    kind: "l10n.tax",
    externalId: "l10n_id_pph",
    rate: 0.02,
    effectiveFrom: "2020-01-01",
    effectiveTo: null,
  },
];

describe("Indonesia chart and tax data", () => {
  it("chart of accounts rows load by external id", () => {
    const index = loadChartOfAccounts(accounts);

    expect(index.size).toBe(2);
    expect(index.get("l10n_id_cash")?.code).toBe("1010");
    expect(index.get("l10n_id_sales")?.name).toBe("Penjualan");
  });

  it("tax rows carry effective date", () => {
    const index = loadTaxRows(taxes);

    expect(index.get("l10n_id_ppn")?.effectiveFrom).toBe("2022-04-01");
    expect(index.get("l10n_id_ppn")?.rate).toBe(0.11);
    expect(index.get("l10n_id_pph")?.effectiveFrom).toBe("2020-01-01");
  });

  it("rejects duplicate accounts and malformed tax dates", () => {
    expect(() => loadChartOfAccounts([...accounts, accounts[0]!])).toThrow(
      "L10N_ACCOUNT_DUPLICATE",
    );

    expect(() =>
      loadTaxRows([
        ...taxes,
        {
          kind: "l10n.tax",
          externalId: "l10n_id_ppn",
          rate: 0.12,
          effectiveFrom: "2022-01-01",
          effectiveTo: null,
        },
      ]),
    ).toThrow("L10N_TAX_EFFECTIVE_ORDER");

    expect(() =>
      loadTaxRows([
        {
          kind: "l10n.tax",
          externalId: "l10n_id_bad",
          rate: 0.1,
          effectiveFrom: "01-01-2022",
          effectiveTo: null,
        },
      ]),
    ).toThrow("L10N_TAX_EFFECTIVE_FROM_INVALID");
  });
});

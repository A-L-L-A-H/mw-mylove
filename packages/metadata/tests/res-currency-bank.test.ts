import { describe, expect, test } from "bun:test";
import {
  BankRegistry,
  CurrencyRegistry,
  RateRegistry,
} from "../src/res-currency-bank.ts";

describe("CurrencyRegistry", () => {
  test("stores precision and symbol", () => {
    const registry = new CurrencyRegistry();
    const row = registry.register({
      code: "IDR",
      symbol: "Rp",
      decimalPrecision: 2,
    });
    expect(row.symbol).toBe("Rp");
    expect(row.decimalPrecision).toBe(2);
  });

  test("rejects malformed code", () => {
    const registry = new CurrencyRegistry();
    expect(() =>
      registry.register({ code: "idr", symbol: "R", decimalPrecision: 2 }),
    ).toThrow("CURRENCY_CODE_INVALID");
  });

  test("rejects missing symbol", () => {
    const registry = new CurrencyRegistry();
    expect(() =>
      registry.register({ code: "USD", symbol: "", decimalPrecision: 2 }),
    ).toThrow("SYMBOL_REQUIRED");
  });

  test("rejects negative precision", () => {
    const registry = new CurrencyRegistry();
    expect(() =>
      registry.register({ code: "USD", symbol: "$", decimalPrecision: -1 }),
    ).toThrow("PRECISION_INVALID");
  });

  test("rejects duplicate currency", () => {
    const registry = new CurrencyRegistry();
    registry.register({ code: "USD", symbol: "$", decimalPrecision: 2 });
    expect(() =>
      registry.register({ code: "USD", symbol: "$", decimalPrecision: 2 }),
    ).toThrow("CURRENCY_EXISTS");
  });

  test("unknown currency throws", () => {
    const registry = new CurrencyRegistry();
    expect(() => registry.get("EUR")).toThrow("CURRENCY_NOT_FOUND");
  });
});

describe("RateRegistry", () => {
  const makeRates = () => {
    const currencies = new CurrencyRegistry();
    currencies.register({ code: "IDR", symbol: "Rp", decimalPrecision: 2 });
    return new RateRegistry(currencies);
  };

  test("stores date and rate", () => {
    const rates = makeRates();
    const row = rates.register({
      currencyCode: "IDR",
      rateDate: "2026-01-01",
      rate: 15800.5,
    });
    expect(row.rateDate).toBe("2026-01-01");
    expect(row.rate).toBe(15800.5);
    expect(rates.rateAt("IDR", "2026-01-01")).toBe(row);
  });

  test("rejects malformed date", () => {
    const rates = makeRates();
    expect(() =>
      rates.register({ currencyCode: "IDR", rateDate: "01/2026", rate: 1 }),
    ).toThrow("RATE_DATE_INVALID");
  });

  test("rejects non-positive rate", () => {
    const rates = makeRates();
    expect(() =>
      rates.register({ currencyCode: "IDR", rateDate: "2026-01-01", rate: 0 }),
    ).toThrow("RATE_INVALID");
  });

  test("rejects rate for unknown currency", () => {
    const currencies = new CurrencyRegistry();
    const rates = new RateRegistry(currencies);
    expect(() =>
      rates.register({ currencyCode: "XXX", rateDate: "2026-01-01", rate: 1 }),
    ).toThrow("CURRENCY_NOT_FOUND");
  });

  test("rejects duplicate rate", () => {
    const rates = makeRates();
    const row = { currencyCode: "IDR", rateDate: "2026-01-01", rate: 15800 };
    rates.register(row);
    expect(() => rates.register({ ...row })).toThrow("RATE_EXISTS");
  });
});

describe("BankRegistry", () => {
  test("stores bank row", () => {
    const registry = new BankRegistry();
    const row = registry.register({
      code: "BCA",
      name: "Bank Central Asia",
      bic: "CENAIDJA",
    });
    expect(row.bic).toBe("CENAIDJA");
    expect(registry.get("BCA")).toBe(row);
  });

  test("rejects malformed BIC", () => {
    const registry = new BankRegistry();
    expect(() =>
      registry.register({ code: "BAD", name: "Bad Bank", bic: "nope" }),
    ).toThrow("BIC_INVALID");
  });

  test("rejects duplicate bank", () => {
    const registry = new BankRegistry();
    const row = { code: "BCA", name: "BCA", bic: "CENAIDJA" };
    registry.register(row);
    expect(() => registry.register({ ...row })).toThrow("BANK_EXISTS");
  });

  test("unknown bank throws", () => {
    const registry = new BankRegistry();
    expect(() => registry.get("BRI")).toThrow("BANK_NOT_FOUND");
  });
});

export class CurrencyError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "CurrencyError";
  }
}

export interface CurrencyRow {
  readonly code: string;
  readonly symbol: string;
  readonly decimalPrecision: number;
}

export class CurrencyRegistry {
  private readonly rows = new Map<string, CurrencyRow>();

  register(input: CurrencyRow): CurrencyRow {
    if (!/^[A-Z]{3}$/.test(input.code)) {
      throw new CurrencyError(
        "CURRENCY_CODE_INVALID",
        `CURRENCY_CODE_INVALID: currency code must be ISO 4217 alpha-3: ${input.code}`,
      );
    }
    if (!input.symbol) {
      throw new CurrencyError(
        "SYMBOL_REQUIRED",
        `SYMBOL_REQUIRED: currency ${input.code} needs a symbol`,
      );
    }
    if (!(
      Number.isInteger(input.decimalPrecision) && input.decimalPrecision >= 0
    )) {
      throw new CurrencyError(
        "PRECISION_INVALID",
        `PRECISION_INVALID: decimal precision must be a non-negative ` +
          `integer: ${input.decimalPrecision}`,
      );
    }
    if (this.rows.has(input.code)) {
      throw new CurrencyError(
        "CURRENCY_EXISTS",
        `CURRENCY_EXISTS: currency already registered: ${input.code}`,
      );
    }
    this.rows.set(input.code, input);
    return input;
  }

  get(code: string): CurrencyRow {
    const row = this.rows.get(code);
    if (!row) {
      throw new CurrencyError(
        "CURRENCY_NOT_FOUND",
        `CURRENCY_NOT_FOUND: currency not found: ${code}`,
      );
    }
    return row;
  }
}

export interface RateRow {
  readonly currencyCode: string;
  readonly rateDate: string;
  readonly rate: number;
}

export class RateRegistry {
  constructor(private readonly currencies: CurrencyRegistry) {}

  private readonly rows = new Map<string, RateRow>();

  register(input: RateRow): RateRow {
    this.currencies.get(input.currencyCode);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(input.rateDate)) {
      throw new CurrencyError(
        "RATE_DATE_INVALID",
        `RATE_DATE_INVALID: rate date must be YYYY-MM-DD: ${input.rateDate}`,
      );
    }
    if (!(input.rate > 0)) {
      throw new CurrencyError(
        "RATE_INVALID",
        `RATE_INVALID: rate must be positive: ${input.rate}`,
      );
    }
    const key = `${input.currencyCode}@${input.rateDate}`;
    if (this.rows.has(key)) {
      throw new CurrencyError(
        "RATE_EXISTS",
        `RATE_EXISTS: rate already registered: ${key}`,
      );
    }
    this.rows.set(key, input);
    return input;
  }

  rateAt(currencyCode: string, rateDate: string): RateRow {
    const row = this.rows.get(`${currencyCode}@${rateDate}`);
    if (!row) {
      throw new CurrencyError(
        "RATE_NOT_FOUND",
        `RATE_NOT_FOUND: no rate for ${currencyCode} at ${rateDate}`,
      );
    }
    return row;
  }
}

export interface BankRow {
  readonly code: string;
  readonly name: string;
  readonly bic: string;
}

export class BankRegistry {
  private readonly rows = new Map<string, BankRow>();

  register(input: BankRow): BankRow {
    if (!/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(input.bic)) {
      throw new CurrencyError(
        "BIC_INVALID",
        `BIC_INVALID: BIC must be 8 or 11 characters: ${input.bic}`,
      );
    }
    if (this.rows.has(input.code)) {
      throw new CurrencyError(
        "BANK_EXISTS",
        `BANK_EXISTS: bank already registered: ${input.code}`,
      );
    }
    this.rows.set(input.code, input);
    return input;
  }

  get(code: string): BankRow {
    const row = this.rows.get(code);
    if (!row) {
      throw new CurrencyError(
        "BANK_NOT_FOUND",
        `BANK_NOT_FOUND: bank not found: ${code}`,
      );
    }
    return row;
  }
}

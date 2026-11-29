export class LocalizationError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "LocalizationError";
  }
}

export interface LanguageRow {
  readonly code: string;
  readonly name: string;
  readonly timeZone: string;
}

export class LanguageRegistry {
  private readonly rows = new Map<string, LanguageRow>();

  register(input: LanguageRow): LanguageRow {
    if (!/^[a-z]{2}(_[A-Z]{2})?$/.test(input.code)) {
      throw new LocalizationError(
        "LANG_CODE_INVALID",
        `LANG_CODE_INVALID: language code must be ll or ll_CC: ${input.code}`,
      );
    }
    if (!input.timeZone) {
      throw new LocalizationError(
        "TIMEZONE_REQUIRED",
        `TIMEZONE_REQUIRED: language ${input.code} needs a timezone`,
      );
    }
    if (this.rows.has(input.code)) {
      throw new LocalizationError(
        "LANGUAGE_EXISTS",
        `LANGUAGE_EXISTS: language already registered: ${input.code}`,
      );
    }
    this.rows.set(input.code, input);
    return input;
  }

  get(code: string): LanguageRow {
    const row = this.rows.get(code);
    if (!row) {
      throw new LocalizationError(
        "LANGUAGE_NOT_FOUND",
        `LANGUAGE_NOT_FOUND: language not found: ${code}`,
      );
    }
    return row;
  }
}

export interface CountryRow {
  readonly code: string;
  readonly name: string;
}

export interface CountryStateRow {
  readonly code: string;
  readonly name: string;
  readonly countryCode: string;
}

export class CountryRegistry {
  private readonly countries = new Map<string, CountryRow>();
  private readonly states = new Map<string, CountryStateRow>();

  registerCountry(input: CountryRow): CountryRow {
    if (!/^[A-Z]{2}$/.test(input.code)) {
      throw new LocalizationError(
        "COUNTRY_CODE_INVALID",
        `COUNTRY_CODE_INVALID: country code must be ISO 3166-1 alpha-2: ${input.code}`,
      );
    }
    if (this.countries.has(input.code)) {
      throw new LocalizationError(
        "COUNTRY_EXISTS",
        `COUNTRY_EXISTS: country already registered: ${input.code}`,
      );
    }
    this.countries.set(input.code, input);
    return input;
  }

  registerState(input: CountryStateRow): CountryStateRow {
    if (!this.countries.has(input.countryCode)) {
      throw new LocalizationError(
        "COUNTRY_NOT_FOUND",
        `COUNTRY_NOT_FOUND: state ${input.code} references unknown country: ${input.countryCode}`,
      );
    }
    if (this.states.has(input.code)) {
      throw new LocalizationError(
        "STATE_EXISTS",
        `STATE_EXISTS: state already registered: ${input.code}`,
      );
    }
    this.states.set(input.code, input);
    return input;
  }

  getCountry(code: string): CountryRow {
    const row = this.countries.get(code);
    if (!row) {
      throw new LocalizationError(
        "COUNTRY_NOT_FOUND",
        `COUNTRY_NOT_FOUND: country not found: ${code}`,
      );
    }
    return row;
  }

  statesOf(countryCode: string): CountryStateRow[] {
    this.getCountry(countryCode);
    return [...this.states.values()].filter(
      (s) => s.countryCode === countryCode,
    );
  }
}

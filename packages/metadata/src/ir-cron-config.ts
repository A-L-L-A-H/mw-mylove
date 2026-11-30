export type ConfigValueType = "string" | "int" | "float" | "bool";

export interface CronRow {
  readonly name: string;
  readonly intervalNumber: number;
  readonly intervalUnit: "minutes" | "hours" | "days" | "weeks";
  readonly nextCall: string;
}

export class CronConfigError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = "CronConfigError";
    this.code = code;
  }
}

export class CronRegistry {
  readonly #crons = new Map<string, CronRow>();

  register(row: CronRow): void {
    if (this.#crons.has(row.name)) {
      throw new CronConfigError(
        "CRON_EXISTS",
        `Cron ${row.name} already registered`,
      );
    }
    if (row.intervalNumber <= 0) {
      throw new CronConfigError(
        "INTERVAL_INVALID",
        `Cron ${row.name} interval must be positive`,
      );
    }
    this.#crons.set(row.name, row);
  }

  get(name: string): CronRow | undefined {
    return this.#crons.get(name);
  }

  require(name: string): CronRow {
    const cron = this.#crons.get(name);
    if (!cron) {
      throw new CronConfigError(
        "CRON_NOT_FOUND",
        `Cron ${name} not registered`,
      );
    }
    return cron;
  }

  intervalMinutes(name: string): number {
    const cron = this.require(name);
    const unitMinutes: Record<CronRow["intervalUnit"], number> = {
      minutes: 1,
      hours: 60,
      days: 1440,
      weeks: 10_080,
    };
    return cron.intervalNumber * unitMinutes[cron.intervalUnit];
  }
}

export class ConfigParameterStore {
  readonly #params = new Map<
    string,
    { type: ConfigValueType; value: string }
  >();

  set(name: string, type: ConfigValueType, value: string): void {
    this.#params.set(name, { type, value });
  }

  readString(name: string): string {
    const param = this.#requireParam(name);
    if (param.type !== "string") {
      throw new CronConfigError(
        "TYPE_MISMATCH",
        `Parameter ${name} is not a string`,
      );
    }
    return param.value;
  }

  readInt(name: string): number {
    const param = this.#requireParam(name);
    if (param.type !== "int") {
      throw new CronConfigError(
        "TYPE_MISMATCH",
        `Parameter ${name} is not an int`,
      );
    }
    const parsed = Number.parseInt(param.value, 10);
    if (Number.isNaN(parsed)) {
      throw new CronConfigError(
        "VALUE_INVALID",
        `Parameter ${name} is not a valid int`,
      );
    }
    return parsed;
  }

  readFloat(name: string): number {
    const param = this.#requireParam(name);
    if (param.type !== "float") {
      throw new CronConfigError(
        "TYPE_MISMATCH",
        `Parameter ${name} is not a float`,
      );
    }
    const parsed = Number.parseFloat(param.value);
    if (Number.isNaN(parsed)) {
      throw new CronConfigError(
        "VALUE_INVALID",
        `Parameter ${name} is not a valid float`,
      );
    }
    return parsed;
  }

  readBool(name: string): boolean {
    const param = this.#requireParam(name);
    if (param.type !== "bool") {
      throw new CronConfigError(
        "TYPE_MISMATCH",
        `Parameter ${name} is not a bool`,
      );
    }
    if (param.value === "true") return true;
    if (param.value === "false") return false;
    throw new CronConfigError(
      "VALUE_INVALID",
      `Parameter ${name} is not a valid bool`,
    );
  }

  readTyped(name: string): string | number | boolean {
    const param = this.#requireParam(name);
    switch (param.type) {
      case "string": {
        return param.value;
      }
      case "int": {
        return this.readInt(name);
      }
      case "float": {
        return this.readFloat(name);
      }
      case "bool": {
        return this.readBool(name);
      }
    }
  }

  #requireParam(name: string): { type: ConfigValueType; value: string } {
    const param = this.#params.get(name);
    if (!param) {
      throw new CronConfigError("PARAM_NOT_FOUND", `Parameter ${name} not set`);
    }
    return param;
  }
}

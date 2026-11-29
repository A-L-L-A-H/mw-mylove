export class SequenceError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = "SequenceError";
    this.code = code;
  }
}

export interface DateRange {
  readonly from: string;
  readonly to: string;
}

export interface SequenceDef {
  readonly name: string;
  readonly prefix?: string;
  readonly padding: number;
  readonly ranges?: readonly DateRange[];
}

function isInRange(range: DateRange, date: string): boolean {
  return date >= range.from && date <= range.to;
}

export class SequenceEngine {
  readonly #counters = new Map<string, number>();
  readonly #definitions = new Map<string, SequenceDef>();

  define(def: SequenceDef): void {
    if (this.#definitions.has(def.name)) {
      throw new SequenceError(
        "SEQUENCE_EXISTS",
        `Sequence ${def.name} already defined`,
      );
    }
    if (def.padding < 1) {
      throw new SequenceError(
        "PADDING_INVALID",
        `Sequence ${def.name} padding must be >= 1`,
      );
    }
    this.#definitions.set(def.name, def);
  }

  next(name: string, date?: string): string {
    const def = this.#definitions.get(name);
    if (!def) {
      throw new SequenceError(
        "SEQUENCE_NOT_FOUND",
        `Sequence ${name} not defined`,
      );
    }

    if (def.ranges && def.ranges.length > 0) {
      if (!date) {
        throw new SequenceError(
          "DATE_REQUIRED",
          `Sequence ${name} has date ranges; a date is required`,
        );
      }
      const inRange = def.ranges.some((r) => isInRange(r, date));
      if (!inRange) {
        throw new SequenceError(
          "DATE_OUT_OF_RANGE",
          `Date ${date} outside defined ranges for ${name}`,
        );
      }
    }

    const counterKey =
      def.ranges && date ? `${name}@${date.slice(0, 4)}` : name;
    const current = (this.#counters.get(counterKey) ?? 0) + 1;
    this.#counters.set(counterKey, current);

    const padded = String(current).padStart(def.padding, "0");
    const yearSuffix = date ? `/${date.slice(0, 4)}` : "";
    return `${def.prefix ?? ""}${padded}${yearSuffix}`;
  }

  currentValue(name: string): number {
    const counterKey = name;
    return this.#counters.get(counterKey) ?? 0;
  }

  allocateBlock(name: string, size: number): number {
    if (size < 1) {
      throw new SequenceError("BLOCK_SIZE_INVALID", "Block size must be >= 1");
    }
    const def = this.#definitions.get(name);
    if (!def) {
      throw new SequenceError(
        "SEQUENCE_NOT_FOUND",
        `Sequence ${name} not defined`,
      );
    }
    const current = (this.#counters.get(name) ?? 0) + size;
    this.#counters.set(name, current);
    return current;
  }
}

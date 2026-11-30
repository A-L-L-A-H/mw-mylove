export interface ContextData {
  readonly [key: string]: unknown;
}

export class Context {
  readonly data: Readonly<ContextData>;

  constructor(data: ContextData = {}) {
    this.data = { ...data };
  }

  get(key: string): unknown {
    return this.data[key];
  }

  set(key: string, value: unknown): Context {
    return new Context({ ...this.data, [key]: value });
  }

  merge(other: Context): Context {
    return new Context({ ...this.data, ...other.data });
  }
}

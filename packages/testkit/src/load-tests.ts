export type LoadTestErrorCode =
  "INVALID_DURATION" | "INVALID_CONCURRENCY" | "MEASUREMENT_FAILED";

export class LoadTestError extends Error {
  readonly code: LoadTestErrorCode;

  constructor(code: LoadTestErrorCode, message: string) {
    super(message);
    this.name = "LoadTestError";
    this.code = code;
  }
}

export interface LoadTestResult {
  readonly name: string;
  readonly durationMs: number;
  readonly concurrency: number;
  readonly iterations: number;
  readonly p50: number;
  readonly p95: number;
  readonly p99: number;
  readonly throughput: number;
  readonly errors: number;
}

export interface LoadTestConfig {
  readonly name: string;
  readonly durationMs: number;
  readonly concurrency: number;
  readonly warmupMs?: number;
}

export async function runLoadTest<T>(
  config: LoadTestConfig,
  fn: () => Promise<T>,
): Promise<LoadTestResult> {
  if (config.durationMs <= 0) {
    throw new LoadTestError("INVALID_DURATION", "Duration must be positive");
  }
  if (config.concurrency <= 0) {
    throw new LoadTestError(
      "INVALID_CONCURRENCY",
      "Concurrency must be positive",
    );
  }

  const warmupMs = config.warmupMs ?? 100;
  const latencies: number[] = [];
  let errors = 0;
  let iterations = 0;

  const worker = async () => {
    const start = performance.now();
    try {
      await fn();
      latencies.push(performance.now() - start);
    } catch {
      errors++;
    }
    iterations++;
  };

  await Promise.all(
    Array.from({ length: config.concurrency }, async () => {
      const endTime = performance.now() + warmupMs;
      while (performance.now() < endTime) {
        await worker();
      }
    }),
  );

  latencies.length = 0;
  iterations = 0;
  errors = 0;

  const testEndTime = performance.now() + config.durationMs;
  const workers = Array.from({ length: config.concurrency }, async () => {
    while (performance.now() < testEndTime) {
      await worker();
    }
  });

  await Promise.all(workers);

  if (latencies.length === 0) {
    throw new LoadTestError(
      "MEASUREMENT_FAILED",
      "No successful iterations recorded",
    );
  }

  latencies.sort((a, b) => a - b);
  const percentile = (p: number) =>
    latencies[Math.floor((latencies.length * p) / 100)];

  return {
    name: config.name,
    durationMs: config.durationMs,
    concurrency: config.concurrency,
    iterations,
    p50: percentile(50),
    p95: percentile(95),
    p99: percentile(99),
    throughput: iterations / (config.durationMs / 1000),
    errors,
  };
}

export function assertP95UnderThreshold(
  result: LoadTestResult,
  thresholdMs: number,
): void {
  if (result.p95 > thresholdMs) {
    throw new LoadTestError(
      "MEASUREMENT_FAILED",
      `${result.name} p95 ${result.p95.toFixed(2)}ms exceeds threshold ${String(thresholdMs)}ms`,
    );
  }
}

export function createListPageFixture(itemCount: number): readonly unknown[] {
  return Array.from({ length: itemCount }, (_, i) => ({
    id: `item-${String(i)}`,
    value: i,
  }));
}

export function createCrudFixture(): {
  list: () => Promise<readonly unknown[]>;
  create: (data: unknown) => Promise<{ id: string }>;
  read: (id: string) => Promise<unknown>;
  update: (id: string, data: unknown) => Promise<void>;
  delete: (id: string) => Promise<void>;
} {
  const store = new Map<string, unknown>();
  let counter = 0;

  return {
    list: () => Promise.resolve([...store.values()]),
    create: (data) => {
      const id = `rec-${String(counter++)}`;
      store.set(id, data);
      return Promise.resolve({ id });
    },
    read: (id) => {
      const item = store.get(id);
      if (!item) return Promise.reject(new Error("Not found"));
      return Promise.resolve(item);
    },
    update: (id, data) => {
      if (!store.has(id)) return Promise.reject(new Error("Not found"));
      store.set(id, data);
      return Promise.resolve();
    },
    delete: (id) => {
      store.delete(id);
      return Promise.resolve();
    },
  };
}

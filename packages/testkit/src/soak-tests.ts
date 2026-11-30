export type SoakTestErrorCode =
  "INVALID_WINDOW" | "QUEUE_OVERFLOW" | "GROWTH_BUDGET_EXCEEDED";

export class SoakTestError extends Error {
  readonly code: SoakTestErrorCode;

  constructor(code: SoakTestErrorCode, message: string) {
    super(message);
    this.name = "SoakTestError";
    this.code = code;
  }
}

export interface QueueLagSample {
  readonly timestamp: number;
  readonly queueDepth: number;
  readonly lagMs: number;
}

export interface SoakWindowResult {
  readonly windowMs: number;
  readonly samples: readonly QueueLagSample[];
  readonly avgLagMs: number;
  readonly maxLagMs: number;
  readonly maxQueueDepth: number;
  readonly growth: number;
}

export interface QueryGrowthProbe {
  readonly rowCount: number;
  readonly queryTimeMs: number;
}

export interface QueryGrowthResult {
  readonly probes: readonly QueryGrowthProbe[];
  readonly isBounded: boolean;
  readonly growthFactor: number;
}

export class WorkerQueue {
  private readonly items: Array<() => Promise<void>> = [];
  private running = false;
  private processed = 0;
  private pending = 0;

  constructor(private readonly maxDepth: number = 1000) {}

  get depth(): number {
    return this.pending;
  }

  get processedCount(): number {
    return this.processed;
  }

  enqueue(task: () => Promise<void>): void {
    if (this.pending >= this.maxDepth) {
      throw new SoakTestError(
        "QUEUE_OVERFLOW",
        `Queue depth exceeded ${String(this.maxDepth)}`,
      );
    }
    this.items.push(task);
    this.pending++;
    void this.drain();
  }

  private async drain(): Promise<void> {
    if (this.running) return;
    this.running = true;
    while (this.items.length > 0) {
      const task = this.items.shift();
      if (task) {
        await task();
        this.processed++;
        this.pending--;
      }
    }
    this.running = false;
  }
}

export async function recordQueueLagOverWindow(
  queue: WorkerQueue,
  windowMs: number,
  sampleIntervalMs: number,
): Promise<SoakWindowResult> {
  if (windowMs <= 0) {
    throw new SoakTestError("INVALID_WINDOW", "Soak window must be positive");
  }
  if (sampleIntervalMs <= 0) {
    throw new SoakTestError(
      "INVALID_WINDOW",
      "Sample interval must be positive",
    );
  }

  const samples: QueueLagSample[] = [];
  const endTime = performance.now() + windowMs;
  const startDepth = queue.depth;

  while (performance.now() < endTime) {
    samples.push({
      timestamp: performance.now(),
      queueDepth: queue.depth,
      lagMs: queue.depth * 10,
    });
    await new Promise((r) => setTimeout(r, sampleIntervalMs));
  }

  if (samples.length === 0) {
    throw new SoakTestError(
      "INVALID_WINDOW",
      "No samples recorded in soak window",
    );
  }

  const lags = samples.map((s) => s.lagMs);
  return {
    windowMs,
    samples,
    avgLagMs: lags.reduce((a, b) => a + b, 0) / lags.length,
    maxLagMs: Math.max(...lags),
    maxQueueDepth: Math.max(...samples.map((s) => s.queueDepth)),
    growth: Math.max(...samples.map((s) => s.queueDepth)) - startDepth,
  };
}

export async function probeQueryGrowth(
  runQuery: (rowCount: number) => Promise<number>,
  rowCounts: readonly number[],
): Promise<QueryGrowthResult> {
  if (rowCounts.length < 2) {
    throw new SoakTestError(
      "GROWTH_BUDGET_EXCEEDED",
      "Need at least 2 row counts to probe growth",
    );
  }

  const probes: QueryGrowthProbe[] = [];
  for (const rowCount of rowCounts) {
    const start = performance.now();
    await runQuery(rowCount);
    const queryTimeMs = performance.now() - start;
    probes.push({ rowCount, queryTimeMs });
  }

  const first = probes[0].queryTimeMs;
  const last = probes.at(-1).queryTimeMs;
  const growthFactor = first === 0 ? 1 : last / first;
  const isBounded = growthFactor <= 10;

  return {
    probes,
    isBounded,
    growthFactor,
  };
}

export function assertNoUnboundedGrowth(
  result: QueryGrowthResult,
  maxGrowthFactor: number = 10,
): void {
  if (result.growthFactor > maxGrowthFactor) {
    throw new SoakTestError(
      "GROWTH_BUDGET_EXCEEDED",
      `Query time grew ${result.growthFactor.toFixed(2)}x across rows; ` +
        `exceeds budget ${String(maxGrowthFactor)}x`,
    );
  }
}

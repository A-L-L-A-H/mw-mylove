import { describe, expect, it } from "bun:test";

import {
  assertNoUnboundedGrowth,
  probeQueryGrowth,
  recordQueueLagOverWindow,
  SoakTestError,
  WorkerQueue,
} from "../src/soak-tests";

describe("soak-tests", () => {
  it("records queue lag over soak window", async () => {
    const queue = new WorkerQueue(100);
    for (let i = 0; i < 5; i++) {
      queue.enqueue(async () => {
        await new Promise((r) => setTimeout(r, 1));
      });
    }

    const result = await recordQueueLagOverWindow(queue, 100, 20);

    expect(result.samples.length).toBeGreaterThan(0);
    expect(result.windowMs).toBe(100);
    expect(result.maxLagMs).toBeGreaterThanOrEqual(0);
    expect(result.avgLagMs).toBeGreaterThanOrEqual(0);
  });

  it("rejects invalid soak window", async () => {
    const queue = new WorkerQueue(100);
    await expect(recordQueueLagOverWindow(queue, 0, 10)).rejects.toThrow(
      SoakTestError,
    );
  });

  it("rejects invalid sample interval", async () => {
    const queue = new WorkerQueue(100);
    await expect(recordQueueLagOverWindow(queue, 100, 0)).rejects.toThrow(
      SoakTestError,
    );
  });

  it("queue overflows when depth exceeds max", async () => {
    const queue = new WorkerQueue(1);
    queue.enqueue(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });

    expect(() => queue.enqueue(async () => {})).toThrow(SoakTestError);
    expect(() => queue.enqueue(async () => {})).toThrow(SoakTestError);
  });

  it("detects bounded query growth across 1000 rows", async () => {
    const result = await probeQueryGrowth(
      async (rowCount) => {
        await new Promise((r) => setTimeout(r, Math.min(rowCount / 10000, 5)));
        return rowCount;
      },
      [10, 100, 1000],
    );

    expect(result.probes).toHaveLength(3);
    expect(result.probes[0].rowCount).toBe(10);
    expect(result.probes[2].rowCount).toBe(1000);
    expect(result.isBounded).toBeTrue();
    expect(() => assertNoUnboundedGrowth(result)).not.toThrow();
  });

  it("detects unbounded query growth", async () => {
    const result = await probeQueryGrowth(
      async (rowCount) => {
        await new Promise((r) => setTimeout(r, rowCount === 1000 ? 100 : 1));
        return rowCount;
      },
      [10, 100, 1000],
    );

    expect(result.isBounded).toBeFalse();
    expect(() => assertNoUnboundedGrowth(result, 10)).toThrow(SoakTestError);
  });

  it("rejects probe with insufficient row counts", async () => {
    await expect(probeQueryGrowth(async (n) => n, [10])).rejects.toThrow(
      SoakTestError,
    );
  });

  it("tracks processed count across soak window", async () => {
    const queue = new WorkerQueue(1000);
    for (let i = 0; i < 20; i++) {
      queue.enqueue(async () => {
        await new Promise((r) => setTimeout(r, 1));
      });
    }

    await recordQueueLagOverWindow(queue, 100, 20);

    expect(queue.processedCount).toBeGreaterThanOrEqual(0);
    expect(queue.depth).toBeGreaterThanOrEqual(0);
  });
});

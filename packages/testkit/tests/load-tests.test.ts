import { describe, expect, it } from "bun:test";

import {
  assertP95UnderThreshold,
  createCrudFixture,
  createListPageFixture,
  LoadTestError,
  runLoadTest,
  type LoadTestResult,
} from "../src/load-tests";

describe("load-tests", () => {
  it("runs load test and returns metrics", async () => {
    const result = await runLoadTest(
      {
        name: "test-op",
        durationMs: 100,
        concurrency: 2,
        warmupMs: 10,
      },
      async () => {
        await new Promise((r) => setTimeout(r, 1));
      },
    );

    expect(result.name).toBe("test-op");
    expect(result.durationMs).toBe(100);
    expect(result.concurrency).toBe(2);
    expect(result.iterations).toBeGreaterThan(0);
    expect(result.p50).toBeGreaterThanOrEqual(0);
    expect(result.p95).toBeGreaterThanOrEqual(result.p50);
    expect(result.p99).toBeGreaterThanOrEqual(result.p95);
    expect(result.throughput).toBeGreaterThan(0);
    expect(result.errors).toBe(0);
  });

  it("rejects invalid duration", async () => {
    await expect(
      runLoadTest(
        { name: "test", durationMs: 0, concurrency: 1 },
        async () => {},
      ),
    ).rejects.toThrow(LoadTestError);
  });

  it("rejects invalid concurrency", async () => {
    await expect(
      runLoadTest(
        { name: "test", durationMs: 100, concurrency: 0 },
        async () => {},
      ),
    ).rejects.toThrow(LoadTestError);
  });

  it("records errors in load test", async () => {
    let callCount = 0;
    const result = await runLoadTest(
      {
        name: "error-op",
        durationMs: 50,
        concurrency: 2,
        warmupMs: 5,
      },
      async () => {
        callCount++;
        if (callCount % 3 === 0) {
          throw new Error("Simulated error");
        }
      },
    );

    expect(result.errors).toBeGreaterThan(0);
    expect(result.iterations).toBeGreaterThan(result.errors);
  });

  it("assertP95UnderThreshold passes when under threshold", () => {
    const result: LoadTestResult = {
      name: "test",
      durationMs: 100,
      concurrency: 1,
      iterations: 100,
      p50: 10,
      p95: 50,
      p99: 80,
      throughput: 1000,
      errors: 0,
    };
    expect(() => assertP95UnderThreshold(result, 100)).not.toThrow();
  });

  it("assertP95UnderThreshold throws when over threshold", () => {
    const result: LoadTestResult = {
      name: "test",
      durationMs: 100,
      concurrency: 1,
      iterations: 100,
      p50: 10,
      p95: 150,
      p99: 200,
      throughput: 1000,
      errors: 0,
    };
    expect(() => assertP95UnderThreshold(result, 100)).toThrow(LoadTestError);
  });

  it("list page p95 under 300ms on fixture", async () => {
    const fixture = createListPageFixture(1000);
    let index = 0;

    const result = await runLoadTest(
      {
        name: "list-page",
        durationMs: 200,
        concurrency: 5,
        warmupMs: 20,
      },
      async () => {
        const item = fixture[index % fixture.length];
        index++;
        return item;
      },
    );

    expect(result.p95).toBeLessThan(300);
  });

  it("CRUD mutation p95 under 250ms", async () => {
    const { list, create, read, update, delete: del } = createCrudFixture();

    await create({ name: "initial" });

    const result = await runLoadTest(
      {
        name: "crud-mutation",
        durationMs: 200,
        concurrency: 3,
        warmupMs: 20,
      },
      async () => {
        const { id } = await create({ name: "new", value: Math.random() });
        await read(id);
        await update(id, { name: "updated", value: Math.random() });
        await del(id);
      },
    );

    expect(result.p95).toBeLessThan(250);
  });
});
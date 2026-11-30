import { describe, expect, it } from "bun:test";

import {
  assertNoIncompatibleJobs,
  pauseIncompatibleJobs,
  pinWorkerGeneration,
  resolveGenerationForWorker,
  WorkerCompatError,
  type RegistrySnapshot,
  type WorkerJob,
} from "../src/worker-compat";

describe("worker-compat", () => {
  it("worker pins registry generation", () => {
    const pin = pinWorkerGeneration("worker-1", 5, [1, 2]);

    expect(pin.workerId).toBe("worker-1");
    expect(pin.pinnedGeneration).toBe(5);
    expect(pin.supportedSchemaVersions).toEqual([1, 2]);
    expect(pin.pinnedAt).toBeGreaterThan(0);
  });

  it("resolves compatible generation", () => {
    const pin = pinWorkerGeneration("worker-1", 5, [1, 2]);
    const registry: RegistrySnapshot = {
      generation: 7,
      schemaVersion: 2,
      entries: new Map(),
    };

    const result = resolveGenerationForWorker(pin, registry);

    expect(result.canServe).toBeTrue();
    expect(result.generation).toBe(7);
  });

  it("blocks worker on incompatible schema", () => {
    const pin = pinWorkerGeneration("worker-1", 5, [1]);
    const registry: RegistrySnapshot = {
      generation: 7,
      schemaVersion: 2,
      entries: new Map(),
    };

    const result = resolveGenerationForWorker(pin, registry);

    expect(result.canServe).toBeFalse();
    expect(result.reason).toContain("does not support schema version 2");
  });

  it("pauses jobs on incompatible schema", () => {
    const pin = pinWorkerGeneration("worker-1", 5, [1]);
    const registry: RegistrySnapshot = {
      generation: 7,
      schemaVersion: 2,
      entries: new Map(),
    };
    const jobs: readonly WorkerJob[] = [
      { id: "j1", workerId: "worker-1", generation: 5, status: "queued" },
      { id: "j2", workerId: "worker-1", generation: 5, status: "running" },
      { id: "j3", workerId: "worker-1", generation: 5, status: "completed" },
      { id: "j4", workerId: "worker-2", generation: 5, status: "queued" },
    ];

    const paused = pauseIncompatibleJobs(jobs, pin, registry);

    expect(paused[0].status).toBe("paused");
    expect(paused[1].status).toBe("paused");
    expect(paused[2].status).toBe("completed");
    expect(paused[3].status).toBe("queued");
  });

  it("does not pause jobs when schema compatible", () => {
    const pin = pinWorkerGeneration("worker-1", 5, [1, 2]);
    const registry: RegistrySnapshot = {
      generation: 7,
      schemaVersion: 2,
      entries: new Map(),
    };
    const jobs: readonly WorkerJob[] = [
      { id: "j1", workerId: "worker-1", generation: 5, status: "queued" },
    ];

    const result = pauseIncompatibleJobs(jobs, pin, registry);
    expect(result[0].status).toBe("queued");
  });

  it("assertNoIncompatibleJobs throws when active jobs remain", () => {
    const pin = pinWorkerGeneration("worker-1", 5, [1]);
    const registry: RegistrySnapshot = {
      generation: 7,
      schemaVersion: 2,
      entries: new Map(),
    };
    const jobs: readonly WorkerJob[] = [
      { id: "j1", workerId: "worker-1", generation: 5, status: "queued" },
    ];

    expect(() => assertNoIncompatibleJobs(jobs, pin, registry)).toThrow(
      WorkerCompatError,
    );
  });

  it("rejects invalid pin generation", () => {
    expect(() => pinWorkerGeneration("worker-1", 0, [1])).toThrow(
      WorkerCompatError,
    );
    expect(() => pinWorkerGeneration("", 1, [1])).toThrow(WorkerCompatError);
    expect(() => pinWorkerGeneration("worker-1", 1, [])).toThrow(
      WorkerCompatError,
    );
  });
});

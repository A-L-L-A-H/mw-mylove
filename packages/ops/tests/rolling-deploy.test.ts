import { describe, expect, it } from "bun:test";

import {
  completeRollout,
  createRegistryGeneration,
  resolveActiveGeneration,
  rollbackRollout,
  RollingDeployError,
  startRollout,
  validateGeneration,
  type WorkerCompatibility,
} from "../src/rolling-deploy";

const workers: readonly WorkerCompatibility[] = [
  { workerId: "w1", supportedSchemaVersions: [1, 2] },
  { workerId: "w2", supportedSchemaVersions: [1, 2] },
];

describe("rolling-deploy", () => {
  it("old registry serves until new generation is validated", () => {
    const current = createRegistryGeneration(1, 1, new Map([["a", "v1"]]));
    const candidate = createRegistryGeneration(2, 2, new Map([["a", "v2"]]));

    const state = startRollout(current, candidate, workers);

    expect(state.activeGeneration).toBe(1);
    expect(state.candidateGeneration).toBe(2);
    expect(state.status).toBe("validating");
    expect(resolveActiveGeneration(state)).toBe(1);
  });

  it("completes rollout and promotes candidate generation", () => {
    const current = createRegistryGeneration(1, 1, new Map());
    const candidate = createRegistryGeneration(2, 2, new Map());

    const state = startRollout(current, candidate, workers);
    const completed = completeRollout(state);

    expect(completed.activeGeneration).toBe(2);
    expect(completed.candidateGeneration).toBeNull();
    expect(completed.status).toBe("stable");
    expect(resolveActiveGeneration(completed)).toBe(2);
  });

  it("incompatible schema blocks rollout", () => {
    const current = createRegistryGeneration(1, 1, new Map());
    const candidate = createRegistryGeneration(2, 99, new Map());
    const incompatibleWorkers: readonly WorkerCompatibility[] = [
      { workerId: "w1", supportedSchemaVersions: [1, 2] },
    ];

    expect(() => startRollout(current, candidate, incompatibleWorkers)).toThrow(
      RollingDeployError,
    );
  });

  it("validateGeneration reports blocked reason for incompatible schema", () => {
    const current = createRegistryGeneration(1, 1, new Map());
    const candidate = createRegistryGeneration(2, 99, new Map());

    const result = validateGeneration(
      current,
      candidate,
      [{ workerId: "w-old", supportedSchemaVersions: [1] }],
    );

    expect(result.validated).toBeFalse();
    expect(result.blockedReason).toContain("w-old");
  });

  it("rejects candidate generation not newer than active", () => {
    const current = createRegistryGeneration(5, 1, new Map());
    const candidate = createRegistryGeneration(5, 1, new Map());

    const result = validateGeneration(current, candidate, workers);
    expect(result.validated).toBeFalse();
    expect(result.blockedReason).toContain("newer");
  });

  it("rollback keeps active generation unchanged", () => {
    const current = createRegistryGeneration(1, 1, new Map());
    const candidate = createRegistryGeneration(2, 2, new Map());
    const state = startRollout(current, candidate, workers);

    const rolledBack = rollbackRollout(state, "smoke test failed");

    expect(rolledBack.activeGeneration).toBe(1);
    expect(rolledBack.candidateGeneration).toBeNull();
    expect(rolledBack.status).toBe("rolled-back");
    expect(rolledBack.reason).toBe("smoke test failed");
  });

  it("cannot complete rollout without candidate", () => {
    const state: Parameters<typeof completeRollout>[0] = {
      activeGeneration: 1,
      candidateGeneration: null,
      status: "stable",
    };

    expect(() => completeRollout(state)).toThrow(RollingDeployError);
  });
});
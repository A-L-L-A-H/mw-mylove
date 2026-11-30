import { describe, expect, test, beforeEach } from "bun:test";
import {
  createMigrationRegistry,
  createUpgradePlanner,
} from "../src/upgrade-planner.ts";
import type { ParsedManifest } from "../src/manifest-parser.ts";

interface TestManifest extends ParsedManifest {
  id: string;
}

function createManifest(id: string, version: string): TestManifest {
  return {
    id,
    name: id,
    version,
    depends: [],
    externalDependencies: [],
    license: "MIT",
    summary: "Test module",
  };
}

describe("UpgradePlanner", () => {
  let registry: ReturnType<typeof createMigrationRegistry>;
  let planner: ReturnType<typeof createUpgradePlanner>;

  beforeEach(() => {
    registry = createMigrationRegistry();
    planner = createUpgradePlanner(registry);
  });

  describe("planUpgrade - lists intermediate migrations", () => {
    test("returns empty steps when fromVersion equals toVersion", () => {
      const manifest = createManifest("sales", "1.0.0");
      const plan = planner.planUpgrade(manifest, "1.0.0");

      expect(plan.moduleId).toBe("sales");
      expect(plan.fromVersion).toBe("1.0.0");
      expect(plan.toVersion).toBe("1.0.0");
      expect(plan.steps).toHaveLength(0);
      expect(plan.valid).toBe(true);
      expect(plan.blockingReason).toBeNull();
    });

    test("lists single direct migration step", () => {
      registry.register("sales", {
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        migrationId: "sales/1.1.0/001-add-index",
        checksum: "sha256:abc123",
      });

      const manifest = createManifest("sales", "1.0.0");
      const plan = planner.planUpgrade(manifest, "1.1.0");

      expect(plan.steps).toHaveLength(1);
      expect(plan.steps[0]).toEqual({
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        migrationId: "sales/1.1.0/001-add-index",
        checksum: "sha256:abc123",
      });
      expect(plan.valid).toBe(true);
    });

    test("lists multiple intermediate migration steps in order", () => {
      registry.register("sales", {
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        migrationId: "sales/1.1.0/001-add-index",
        checksum: "sha256:abc123",
      });
      registry.register("sales", {
        fromVersion: "1.1.0",
        toVersion: "1.2.0",
        migrationId: "sales/1.2.0/002-add-column",
        checksum: "sha256:def456",
      });
      registry.register("sales", {
        fromVersion: "1.2.0",
        toVersion: "1.3.0",
        migrationId: "sales/1.3.0/003-create-table",
        checksum: "sha256:ghi789",
      });

      const manifest = createManifest("sales", "1.0.0");
      const plan = planner.planUpgrade(manifest, "1.3.0");

      expect(plan.steps).toHaveLength(3);
      expect(plan.steps[0].fromVersion).toBe("1.0.0");
      expect(plan.steps[0].toVersion).toBe("1.1.0");
      expect(plan.steps[1].fromVersion).toBe("1.1.0");
      expect(plan.steps[1].toVersion).toBe("1.2.0");
      expect(plan.steps[2].fromVersion).toBe("1.2.0");
      expect(plan.steps[2].toVersion).toBe("1.3.0");
      expect(plan.valid).toBe(true);
    });

    test("tracks migrations per module independently", () => {
      registry.register("sales", {
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        migrationId: "sales/1.1.0/001",
        checksum: "sha256:sales1",
      });
      registry.register("inventory", {
        fromVersion: "2.0.0",
        toVersion: "2.1.0",
        migrationId: "inventory/2.1.0/001",
        checksum: "sha256:inv1",
      });

      const salesManifest = createManifest("sales", "1.0.0");
      const salesPlan = planner.planUpgrade(salesManifest, "1.1.0");

      const invManifest = createManifest("inventory", "2.0.0");
      const invPlan = planner.planUpgrade(invManifest, "2.1.0");

      expect(salesPlan.steps).toHaveLength(1);
      expect(salesPlan.steps[0].migrationId).toBe("sales/1.1.0/001");
      expect(invPlan.steps).toHaveLength(1);
      expect(invPlan.steps[0].migrationId).toBe("inventory/2.1.0/001");
    });

    test("returns all intermediate steps for multi-version upgrade", () => {
      registry.register("hr", {
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        migrationId: "hr/1.1.0/a",
        checksum: "a",
      });
      registry.register("hr", {
        fromVersion: "1.1.0",
        toVersion: "1.2.0",
        migrationId: "hr/1.2.0/b",
        checksum: "b",
      });
      registry.register("hr", {
        fromVersion: "1.2.0",
        toVersion: "1.3.0",
        migrationId: "hr/1.3.0/c",
        checksum: "c",
      });
      registry.register("hr", {
        fromVersion: "1.3.0",
        toVersion: "1.4.0",
        migrationId: "hr/1.4.0/d",
        checksum: "d",
      });

      const manifest = createManifest("hr", "1.0.0");
      const plan = planner.planUpgrade(manifest, "1.4.0");

      expect(plan.steps).toHaveLength(4);
      expect(plan.steps.map((s) => s.migrationId)).toEqual([
        "hr/1.1.0/a",
        "hr/1.2.0/b",
        "hr/1.3.0/c",
        "hr/1.4.0/d",
      ]);
    });
  });

  describe("planUpgrade - missing migration path blocks upgrade", () => {
    test("blocks when no migration registered", () => {
      const manifest = createManifest("sales", "1.0.0");
      const plan = planner.planUpgrade(manifest, "2.0.0");

      expect(plan.valid).toBe(false);
      expect(plan.blockingReason).toContain("No migration path");
      expect(plan.blockingReason).toContain("sales");
      expect(plan.steps).toHaveLength(0);
    });

    test("blocks when migration chain has gap", () => {
      registry.register("sales", {
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        migrationId: "sales/1.1.0/001",
        checksum: "sha256:abc",
      });
      registry.register("sales", {
        fromVersion: "1.2.0",
        toVersion: "1.3.0",
        migrationId: "sales/1.3.0/002",
        checksum: "sha256:def",
      });

      const manifest = createManifest("sales", "1.0.0");
      const plan = planner.planUpgrade(manifest, "1.3.0");

      expect(plan.valid).toBe(false);
      expect(plan.blockingReason).toContain("No migration path");
      expect(plan.steps).toHaveLength(1);
      expect(plan.steps[0].toVersion).toBe("1.1.0");
    });

    test("blocks when migration goes backwards", () => {
      registry.register("sales", {
        fromVersion: "1.1.0",
        toVersion: "1.0.0",
        migrationId: "sales/1.0.0/downgrade",
        checksum: "sha256:abc",
      });

      const manifest = createManifest("sales", "1.0.0");
      const plan = planner.planUpgrade(manifest, "1.1.0");

      expect(plan.valid).toBe(false);
      expect(plan.blockingReason).toContain("No migration path");
    });

    test("blocks when module has no migrations registered at all", () => {
      const manifest = createManifest("unknown", "1.0.0");
      const plan = planner.planUpgrade(manifest, "2.0.0");

      expect(plan.valid).toBe(false);
      expect(plan.blockingReason).toContain("No migration path");
    });
  });

  describe("validatePlan", () => {
    test("validates complete chain", () => {
      registry.register("sales", {
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        migrationId: "sales/1.1.0/001",
        checksum: "sha256:abc",
      });
      registry.register("sales", {
        fromVersion: "1.1.0",
        toVersion: "1.2.0",
        migrationId: "sales/1.2.0/002",
        checksum: "sha256:def",
      });

      const manifest = createManifest("sales", "1.0.0");
      const plan = planner.planUpgrade(manifest, "1.2.0");
      const validation = planner.validatePlan(plan);

      expect(validation.valid).toBe(true);
      expect(validation.errors).toHaveLength(0);
    });

    test("detects broken chain", () => {
      registry.register("sales", {
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        migrationId: "sales/1.1.0/001",
        checksum: "sha256:abc",
      });
      registry.register("sales", {
        fromVersion: "1.2.0",
        toVersion: "1.3.0",
        migrationId: "sales/1.3.0/002",
        checksum: "sha256:def",
      });

      const manifest = createManifest("sales", "1.0.0");
      const plan = planner.planUpgrade(manifest, "1.3.0");
      const validation = planner.validatePlan(plan);

      expect(validation.valid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(0);
      expect(validation.errors[0]).toContain("incomplete");
    });

    test("detects duplicate checksums", () => {
      registry.register("sales", {
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        migrationId: "sales/1.1.0/001",
        checksum: "sha256:same",
      });
      registry.register("sales", {
        fromVersion: "1.1.0",
        toVersion: "1.2.0",
        migrationId: "sales/1.2.0/002",
        checksum: "sha256:same",
      });

      const manifest = createManifest("sales", "1.0.0");
      const plan = planner.planUpgrade(manifest, "1.2.0");
      const validation = planner.validatePlan(plan);

      expect(validation.valid).toBe(false);
      expect(
        validation.errors.some((e) => e.includes("Duplicate checksum")),
      ).toBe(true);
    });

    test("validates invalid plan has blocking reason", () => {
      const manifest = createManifest("sales", "1.0.0");
      const plan = planner.planUpgrade(manifest, "2.0.0");
      const validation = planner.validatePlan(plan);

      expect(validation.valid).toBe(false);
      expect(validation.errors.length).toBeGreaterThan(0);
    });
  });

  describe("registry", () => {
    test("hasPath returns true for valid path", () => {
      registry.register("sales", {
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        migrationId: "sales/1.1.0/001",
        checksum: "sha256:abc",
      });

      expect(registry.hasPath("sales", "1.0.0", "1.1.0")).toBe(true);
    });

    test("hasPath returns false for missing path", () => {
      expect(registry.hasPath("sales", "1.0.0", "1.1.0")).toBe(false);
    });

    test("hasPath returns false for broken chain", () => {
      registry.register("sales", {
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        migrationId: "sales/1.1.0/001",
        checksum: "sha256:abc",
      });
      registry.register("sales", {
        fromVersion: "1.2.0",
        toVersion: "1.3.0",
        migrationId: "sales/1.3.0/002",
        checksum: "sha256:def",
      });

      expect(registry.hasPath("sales", "1.0.0", "1.3.0")).toBe(false);
    });

    test("getPath returns steps in order", () => {
      registry.register("sales", {
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        migrationId: "sales/1.1.0/001",
        checksum: "sha256:abc",
      });
      registry.register("sales", {
        fromVersion: "1.1.0",
        toVersion: "1.2.0",
        migrationId: "sales/1.2.0/002",
        checksum: "sha256:def",
      });

      const path = registry.getPath("sales", "1.0.0", "1.2.0");
      expect(path).toHaveLength(2);
      expect(path[0].fromVersion).toBe("1.0.0");
      expect(path[1].toVersion).toBe("1.2.0");
    });

    test("getPath returns empty for missing path", () => {
      const path = registry.getPath("sales", "1.0.0", "2.0.0");
      expect(path).toHaveLength(0);
    });
  });
});

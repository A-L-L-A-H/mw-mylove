import { describe, expect, test, beforeEach } from "bun:test";
import { createRollbackManager } from "../src/rollback-manager.ts";

describe("RollbackManager", () => {
  let manager: ReturnType<typeof createRollbackManager>;

  beforeEach(() => {
    manager = createRollbackManager(
      { activeGenerationId: "gen-2" },
      [
        { id: "gen-1", version: "1.0.0" },
        { id: "gen-2", version: "1.1.0" },
      ],
    );
  });

  test("rollback restores prior registry pointer", () => {
    const result = manager.rollback();

    expect(result.success).toBe(true);
    expect(result.activeGenerationId).toBe("gen-1");
    expect(manager.current.activeGenerationId).toBe("gen-1");
  });

  test("failed switch leaves previous generation active", () => {
    manager.registerGeneration({ id: "gen-3", version: "1.2.0" });
    const result = manager.switchGeneration({
      targetGenerationId: "gen-3",
      validate: () => false,
    });

    expect(result.success).toBe(false);
    expect(manager.current.activeGenerationId).toBe("gen-2");
  });

  test("successful switch moves pointer", () => {
    manager.registerGeneration({ id: "gen-3", version: "1.2.0" });
    const result = manager.switchGeneration({
      targetGenerationId: "gen-3",
      validate: () => true,
    });

    expect(result.success).toBe(true);
    expect(manager.current.activeGenerationId).toBe("gen-3");
  });

  test("rollback fails with no prior generation", () => {
    const solo = createRollbackManager(
      { activeGenerationId: "gen-1" },
      [{ id: "gen-1", version: "1.0.0" }],
    );

    const result = solo.rollback();

    expect(result.success).toBe(false);
    expect(solo.current.activeGenerationId).toBe("gen-1");
  });

  test("switch to unregistered generation fails", () => {
    const result = manager.switchGeneration({
      targetGenerationId: "gen-99",
      validate: () => true,
    });

    expect(result.success).toBe(false);
    expect(manager.current.activeGenerationId).toBe("gen-2");
  });

  test("rollback after switch returns to previous generation", () => {
    manager.registerGeneration({ id: "gen-3", version: "1.2.0" });
    manager.switchGeneration({ targetGenerationId: "gen-3", validate: () => true });

    const result = manager.rollback();

    expect(result.success).toBe(true);
    expect(result.activeGenerationId).toBe("gen-2");
  });
});

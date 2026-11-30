import { describe, expect, test } from "bun:test";
import { AutoInstallEvaluator } from "../src/auto-install-rules.ts";

const makeCandidate = (
  overrides: Partial<Parameters<AutoInstallEvaluator["shouldInstall"]>[0]>,
) => ({
  name: "mod",
  autoInstall: true as const,
  depends: ["base"],
  installedDependencies: ["base"],
  ...overrides,
});

describe("AutoInstallEvaluator", () => {
  test("auto_install true installs when all dependencies present", () => {
    const evaluator = new AutoInstallEvaluator(true);
    expect(evaluator.shouldInstall(makeCandidate({}))).toBe(true);
  });

  test("auto_install true blocks when dependency missing", () => {
    const evaluator = new AutoInstallEvaluator(true);
    expect(
      evaluator.shouldInstall(makeCandidate({ installedDependencies: [] })),
    ).toBe(false);
  });

  test("auto_install false never installs", () => {
    const evaluator = new AutoInstallEvaluator(true);
    expect(evaluator.shouldInstall(makeCandidate({ autoInstall: false }))).toBe(
      false,
    );
  });

  test("auto_install array uses listed subset", () => {
    const evaluator = new AutoInstallEvaluator(true);
    const candidate = makeCandidate({
      autoInstall: ["base"],
      depends: ["base", "account", "sale"],
      installedDependencies: ["base", "account"],
    });
    expect(evaluator.shouldInstall(candidate)).toBe(true);
  });

  test("auto_install array blocks when subset member missing", () => {
    const evaluator = new AutoInstallEvaluator(true);
    const candidate = makeCandidate({
      autoInstall: ["base", "sale"],
      installedDependencies: ["base"],
    });
    expect(evaluator.shouldInstall(candidate)).toBe(false);
  });

  test("rejects empty auto_install array", () => {
    const evaluator = new AutoInstallEvaluator(true);
    expect(() =>
      evaluator.shouldInstall(makeCandidate({ autoInstall: [] })),
    ).toThrow("SUBSET_EMPTY");
  });

  test("disabled evaluator never installs", () => {
    const evaluator = new AutoInstallEvaluator(false);
    expect(evaluator.shouldInstall(makeCandidate({}))).toBe(false);
  });

  test("plan installs eligible modules", () => {
    const evaluator = new AutoInstallEvaluator(true);
    const plan = evaluator.plan([
      makeCandidate({
        name: "ready",
        depends: ["base"],
        installedDependencies: ["base"],
      }),
      makeCandidate({
        name: "blocked",
        depends: ["sale"],
        installedDependencies: ["base"],
      }),
      makeCandidate({ name: "manual", autoInstall: false }),
    ]);
    expect(plan).toEqual(["ready"]);
  });
});

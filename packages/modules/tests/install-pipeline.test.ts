import { describe, expect, test } from "bun:test";
import {
  INSTALL_PHASES,
  InstallPipeline,
  planInstallOrder,
} from "../src/install-pipeline.ts";

const step = (
  phase: (typeof INSTALL_PHASES)[number],
  log: string[],
  external = false,
) => ({
  phase,
  external,
  run: () => log.push(phase),
});

describe("InstallPipeline", () => {
  test("pipeline runs blueprint phase order", () => {
    const log: string[] = [];
    const pipeline = new InstallPipeline();
    const result = pipeline.run([
      step("external", log),
      step("data", log),
      step("commit", log),
      step("schema", log),
      step("preflight", log),
    ]);
    expect(log).toEqual([...INSTALL_PHASES]);
    expect(result.executed).toEqual([...INSTALL_PHASES]);
    expect(
      planInstallOrder([step("data", log), step("preflight", log)]),
    ).toEqual(["preflight", "data"]);
  });

  test("external side effect before commit fails pipeline", () => {
    const log: string[] = [];
    const pipeline = new InstallPipeline();
    expect(() =>
      pipeline.run([
        step("preflight", log),
        step("data", log, true),
        step("commit", log),
      ]),
    ).toThrow("EXTERNAL_SIDE_EFFECT_BEFORE_COMMIT");
    expect(log).toEqual(["preflight"]);
  });

  test("external side effect after commit succeeds", () => {
    const log: string[] = [];
    const pipeline = new InstallPipeline();
    const result = pipeline.run([
      step("preflight", log),
      step("commit", log),
      step("external", log, true),
    ]);
    expect(log).toEqual(["preflight", "commit", "external"]);
    expect(result.committedAt).toBe(INSTALL_PHASES.indexOf("commit"));
  });

  test("missing commit phase fails", () => {
    const pipeline = new InstallPipeline();
    expect(() => pipeline.run([step("preflight", [])])).toThrow(
      "COMMIT_PHASE_REQUIRED",
    );
  });
});

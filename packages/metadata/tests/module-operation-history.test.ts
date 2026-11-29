import { describe, expect, test } from "bun:test";
import { ModuleOperationHistory } from "../src/module-operation-history.ts";

describe("ModuleOperationHistory", () => {
  test("records phase timing", () => {
    const history = new ModuleOperationHistory();
    history.begin("sale", "install", 1000);
    history.startPhase("load", 1000);
    history.endPhase(1050);
    const record = history.commit();
    expect(record.phaseTimings).toEqual([
      { phase: "load", startedAt: 1000, endedAt: 1050 },
    ]);
    expect(history.forModule("sale")).toEqual([record]);
  });

  test("records warning list", () => {
    const history = new ModuleOperationHistory();
    history.begin("crm", "upgrade", 100);
    history.warn("deprecated field partner_id");
    history.warn("orphan menu cleaned");
    const record = history.commit();
    expect(record.warnings).toEqual([
      "deprecated field partner_id",
      "orphan menu cleaned",
    ]);
  });

  test("rejects nested operations", () => {
    const history = new ModuleOperationHistory();
    history.begin("sale", "install", 1000);
    expect(() => history.begin("crm", "install", 1000)).toThrow(
      "OPERATION_OPEN",
    );
    history.commit();
  });

  test("rejects phase end before start", () => {
    const history = new ModuleOperationHistory();
    history.begin("sale", "install", 1000);
    history.startPhase("load", 2000);
    expect(() => history.endPhase(1999)).toThrow("TIMESTAMP_INVALID");
    history.endPhase(2000);
    history.commit();
  });

  test("rejects commit with open phase", () => {
    const history = new ModuleOperationHistory();
    history.begin("sale", "install", 1000);
    history.startPhase("load", 1000);
    expect(() => history.commit()).toThrow("PHASE_OPEN");
  });

  test("rejects empty warning", () => {
    const history = new ModuleOperationHistory();
    history.begin("sale", "install", 1000);
    expect(() => history.warn("")).toThrow("WARNING_EMPTY");
  });

  test("forModule filters other modules", () => {
    const history = new ModuleOperationHistory();
    history.begin("sale", "install", 1000);
    history.commit();
    expect(history.forModule("crm")).toEqual([]);
  });
});

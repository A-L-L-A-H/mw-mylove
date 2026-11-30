import { describe, expect, it } from "bun:test";
import {
  evaluateRecoveryReadiness,
  measureRecoveryPointObjective,
  measureRecoveryTimeObjective,
} from "../src/disaster-recovery";

describe("disaster recovery", () => {
  it("measures recovery point objective within window", () => {
    const rpo = measureRecoveryPointObjective(60000, 1_000_000, 1_030_000);
    expect(rpo.rpoMs).toBe(30000);
    expect(rpo.withinObjective).toBe(true);
  });

  it("flags recovery point objective exceeded", () => {
    const rpo = measureRecoveryPointObjective(60000, 1_000_000, 1_100_000);
    expect(rpo.rpoMs).toBe(100000);
    expect(rpo.withinObjective).toBe(false);
  });

  it("measures recovery time objective met", () => {
    const rto = measureRecoveryTimeObjective(15000, 30000);
    expect(rto.rtoMs).toBe(15000);
    expect(rto.met).toBe(true);
  });

  it("flags recovery time objective exceeded", () => {
    const rto = measureRecoveryTimeObjective(40000, 30000);
    expect(rto.met).toBe(false);
  });

  it("reports ready only when both objectives are satisfied", () => {
    const rpo = measureRecoveryPointObjective(60000, 1_000_000, 1_020_000);
    const rto = measureRecoveryTimeObjective(10000, 30000);
    expect(evaluateRecoveryReadiness(rpo, rto).ready).toBe(true);
  });

  it("reports not ready when rto is exceeded", () => {
    const rpo = measureRecoveryPointObjective(60000, 1_000_000, 1_020_000);
    const rto = measureRecoveryTimeObjective(90000, 30000);
    expect(evaluateRecoveryReadiness(rpo, rto).ready).toBe(false);
  });
});

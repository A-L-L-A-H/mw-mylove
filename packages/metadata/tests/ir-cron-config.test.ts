import { describe, expect, test } from "bun:test";
import {
  CronRegistry,
  ConfigParameterStore,
  type CronRow,
} from "../src/ir-cron-config.ts";

const cron = (overrides: Partial<CronRow> & { name: string }): CronRow => ({
  intervalNumber: 1,
  intervalUnit: "hours",
  nextCall: "2026-01-01T00:00:00Z",
  ...overrides,
});

describe("ir-cron-config (W068)", () => {
  test("cron row stores interval and nextcall", () => {
    const registry = new CronRegistry();
    registry.register(
      cron({ name: "cleanup", intervalNumber: 2, intervalUnit: "days" }),
    );

    const row = registry.require("cleanup");
    expect(row.intervalNumber).toBe(2);
    expect(row.intervalUnit).toBe("days");
    expect(row.nextCall).toBe("2026-01-01T00:00:00Z");
  });

  test("config parameter read returns typed value", () => {
    const store = new ConfigParameterStore();
    store.set("limit", "int", "100");
    store.set("rate", "float", "0.75");
    store.set("active", "bool", "true");
    store.set("label", "string", "hello");

    expect(store.readInt("limit")).toBe(100);
    expect(store.readFloat("rate")).toBe(0.75);
    expect(store.readBool("active")).toBe(true);
    expect(store.readString("label")).toBe("hello");
  });

  test("readTyped dispatches by type", () => {
    const store = new ConfigParameterStore();
    store.set("a", "int", "5");
    store.set("b", "float", "1.5");
    store.set("c", "bool", "false");
    store.set("d", "string", "text");

    expect(store.readTyped("a")).toBe(5);
    expect(store.readTyped("b")).toBe(1.5);
    expect(store.readTyped("c")).toBe(false);
    expect(store.readTyped("d")).toBe("text");
  });

  test("type mismatch rejected", () => {
    const store = new ConfigParameterStore();
    store.set("x", "int", "42");
    expect(() => store.readString("x")).toThrow("TYPE_MISMATCH");
  });

  test("invalid int value rejected", () => {
    const store = new ConfigParameterStore();
    store.set("x", "int", "abc");
    expect(() => store.readInt("x")).toThrow("VALUE_INVALID");
  });

  test("invalid bool value rejected", () => {
    const store = new ConfigParameterStore();
    store.set("x", "bool", "yes");
    expect(() => store.readBool("x")).toThrow("VALUE_INVALID");
  });

  test("unknown parameter rejected", () => {
    const store = new ConfigParameterStore();
    expect(() => store.readInt("ghost")).toThrow("PARAM_NOT_FOUND");
  });

  test("duplicate cron rejected", () => {
    const registry = new CronRegistry();
    registry.register(cron({ name: "c" }));
    expect(() => registry.register(cron({ name: "c" }))).toThrow("CRON_EXISTS");
  });

  test("non-positive interval rejected", () => {
    const registry = new CronRegistry();
    expect(() =>
      registry.register(cron({ name: "c", intervalNumber: 0 })),
    ).toThrow("INTERVAL_INVALID");
  });

  test("intervalMinutes converts units", () => {
    const registry = new CronRegistry();
    registry.register(
      cron({ name: "m", intervalNumber: 30, intervalUnit: "minutes" }),
    );
    registry.register(
      cron({ name: "h", intervalNumber: 2, intervalUnit: "hours" }),
    );
    registry.register(
      cron({ name: "d", intervalNumber: 1, intervalUnit: "days" }),
    );
    registry.register(
      cron({ name: "w", intervalNumber: 1, intervalUnit: "weeks" }),
    );

    expect(registry.intervalMinutes("m")).toBe(30);
    expect(registry.intervalMinutes("h")).toBe(120);
    expect(registry.intervalMinutes("d")).toBe(1440);
    expect(registry.intervalMinutes("w")).toBe(10080);
  });

  test("unknown cron throws", () => {
    const registry = new CronRegistry();
    expect(() => registry.require("ghost")).toThrow("CRON_NOT_FOUND");
  });
});

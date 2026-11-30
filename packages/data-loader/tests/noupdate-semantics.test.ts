import { describe, expect, test } from "bun:test";
import { NoupdateApplier } from "../src/noupdate-semantics.ts";

describe("NoupdateApplier", () => {
  test("noupdate record unchanged on upgrade", () => {
    const applier = new NoupdateApplier();
    const seeded = applier.seed({
      externalId: "base.config",
      values: { value: "local" },
    });
    const after = applier.apply({
      externalId: "base.config",
      values: { value: "upgrade" },
      noupdate: true,
    });
    expect(after).toBe(seeded);
    expect(after.values).toEqual({ value: "local" });
  });

  test("non noupdate record updated on upgrade", () => {
    const applier = new NoupdateApplier();
    applier.seed({ externalId: "base.config", values: { value: "local" } });
    const after = applier.apply({
      externalId: "base.config",
      values: { value: "upgrade" },
      noupdate: false,
    });
    expect(after.values).toEqual({ value: "upgrade" });
    expect(applier.get("base.config")).toBe(after);
  });

  test("seed copies incoming values", () => {
    const applier = new NoupdateApplier();
    const values = { value: "local" };
    const seeded = applier.seed({ externalId: "base.config", values });
    values.value = "mutated";
    expect(seeded.values).toEqual({ value: "local" });
  });

  test("upgrade on unknown record fails", () => {
    const applier = new NoupdateApplier();
    expect(() =>
      applier.apply({ externalId: "base.ghost", values: {}, noupdate: false }),
    ).toThrow("RECORD_NOT_FOUND");
  });

  test("malformed external id fails", () => {
    const applier = new NoupdateApplier();
    expect(() => applier.seed({ externalId: "Bad-Id", values: {} })).toThrow(
      "EXTERNAL_ID_INVALID",
    );
  });
});

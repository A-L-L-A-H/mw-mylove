import { describe, expect, test } from "bun:test";
import {
  ModuleListRefreshWizard,
  PartnerMergeWizard,
} from "../src/admin-wizards.ts";

describe("ModuleListRefreshWizard", () => {
  test("registers addons", () => {
    const wizard = new ModuleListRefreshWizard();
    wizard.refresh([
      { name: "sale", version: "17.0.1.0.0" },
      { name: "crm", version: "17.0.1.0.0" },
    ]);
    expect(wizard.registered("sale").version).toBe("17.0.1.0.0");
    expect(wizard.list).toHaveLength(2);
    expect(wizard.history).toEqual(["refresh:2"]);
  });

  test("rejects empty addon list", () => {
    const wizard = new ModuleListRefreshWizard();
    expect(() => wizard.refresh([])).toThrow("ADDON_LIST_EMPTY");
  });

  test("rejects addon without version", () => {
    const wizard = new ModuleListRefreshWizard();
    expect(() => wizard.refresh([{ name: "sale", version: "" }])).toThrow(
      "ADDON_ROW_INVALID",
    );
  });

  test("re-refresh overwrites existing addon", () => {
    const wizard = new ModuleListRefreshWizard();
    wizard.refresh([{ name: "sale", version: "17.0.1.0.0" }]);
    wizard.refresh([{ name: "sale", version: "17.0.1.1.0" }]);
    expect(wizard.registered("sale").version).toBe("17.0.1.1.0");
  });

  test("unknown addon throws", () => {
    const wizard = new ModuleListRefreshWizard();
    expect(() => wizard.registered("ghost")).toThrow("ADDON_NOT_FOUND");
  });
});

describe("PartnerMergeWizard", () => {
  const makeWizard = () =>
    new PartnerMergeWizard([
      { table: "sale_order", column: "partner_id", partnerId: 7 },
      { table: "res_email", column: "partner_id", partnerId: 7 },
      { table: "sale_order", column: "partner_id", partnerId: 9 },
    ]);

  test("resolves duplicate references to survivor", () => {
    const wizard = makeWizard();
    const moved = wizard.merge(7, 9);
    expect(moved).toBe(2);
    expect(wizard.resolvePartner(7)).toBe(9);
    expect(wizard.resolvePartner(9)).toBe(9);
  });

  test("rejects self-merge", () => {
    const wizard = makeWizard();
    expect(() => wizard.merge(7, 7)).toThrow("MERGE_SAME_PARTNER");
  });

  test("rejects merge with no references", () => {
    const wizard = makeWizard();
    expect(() => wizard.merge(42, 9)).toThrow("NO_REFERENCES");
  });

  test("chains consecutive merges to final survivor", () => {
    const wizard = makeWizard();
    wizard.merge(7, 9);
    wizard.merge(9, 12);
    expect(wizard.resolvePartner(7)).toBe(12);
    expect(wizard.resolved).toHaveLength(2);
  });
});

import { describe, expect, it } from "bun:test";
import manifest from "../__manifest__.json";

describe("Indonesia addon manifest", () => {
  it("manifest depends on account", () => {
    expect(manifest.name).toBe("l10n_id");
    expect(manifest.depends).toContain("account");
    expect(manifest.effectiveDateOwnership).toBe(true);
  });

  it("manifest lists data files in load order", () => {
    expect(manifest.data).toEqual([
      "data/chart_of_accounts.json",
      "data/tax_groups.json",
      "data/taxes.json",
      "data/fiscal_positions.json",
    ]);
    expect(new Set(manifest.data).size).toBe(manifest.data.length);
  });
});

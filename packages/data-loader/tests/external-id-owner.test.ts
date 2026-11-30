import { describe, expect, test } from "bun:test";
import { ExternalIdOwnerRegistry } from "../src/external-id-owner.ts";

describe("ExternalIdOwnerRegistry", () => {
  test("owner addon recorded on record", () => {
    const registry = new ExternalIdOwnerRegistry();
    const record = registry.register(
      "sale.demo_order",
      "sale.order",
      "sale_management",
    );
    expect(record.ownerAddon).toBe("sale_management");
    expect(registry.ownerOf("sale.demo_order")).toBe("sale_management");
    expect(
      registry.register("sale.demo_order", "sale.order", "sale_management"),
    ).toBe(record);
  });

  test("cross-module reference does not transfer owner", () => {
    const registry = new ExternalIdOwnerRegistry();
    registry.register("base.main_partner", "res.partner", "base");
    const referenced = registry.reference("base.main_partner", "account");
    expect(referenced.ownerAddon).toBe("base");
    expect(referenced.references).toEqual(["account"]);
    expect(
      registry.reference("base.main_partner", "account").references,
    ).toEqual(["account"]);
    expect(registry.reference("base.main_partner", "sale").references).toEqual([
      "account",
      "sale",
    ]);
  });

  test("same external id cannot be owned by two addons", () => {
    const registry = new ExternalIdOwnerRegistry();
    registry.register("base.demo", "res.partner", "base");
    expect(() => registry.register("base.demo", "res.partner", "sale")).toThrow(
      "OWNER_CONFLICT",
    );
  });

  test("referencing unknown external id fails", () => {
    const registry = new ExternalIdOwnerRegistry();
    expect(() => registry.reference("base.ghost", "sale")).toThrow(
      "RECORD_NOT_FOUND",
    );
  });

  test("malformed owner addon fails", () => {
    const registry = new ExternalIdOwnerRegistry();
    expect(() =>
      registry.register("base.demo", "res.partner", "bad-addon"),
    ).toThrow("OWNER_ADDON_INVALID");
  });

  test("malformed model fails", () => {
    const registry = new ExternalIdOwnerRegistry();
    expect(() => registry.register("base.demo", "9model", "base")).toThrow(
      "MODEL_INVALID",
    );
  });

  test("unknown record lookup fails", () => {
    const registry = new ExternalIdOwnerRegistry();
    expect(() => registry.get("base.ghost")).toThrow("RECORD_NOT_FOUND");
  });
});

import { describe, expect, test } from "bun:test";
import { Principal, type Grant } from "../src/principal.ts";

describe("principal type", () => {
  test("resolves groups and active companies", () => {
    const principal = new Principal({
      id: 1,
      login: "admin",
      groups: [
        { id: 1, name: "base.group_user" },
        { id: 2, name: "base.group_admin" },
      ],
      active_companies: [1, 3],
    });

    expect(principal.resolveGroupIds()).toEqual([1, 2]);
    expect(principal.resolveActiveCompanies()).toEqual([1, 3]);
    expect(principal.login).toBe("admin");
    expect(principal.id).toBe(1);
  });

  test("empty groups yields no grants", () => {
    const principal = new Principal({ id: 2, login: "public" });
    const grants: readonly Grant[] = [
      { operation: "r", model: "res.partner", group_id: 1 },
      { operation: "c", model: "res.partner", group_id: 2 },
    ];

    expect(principal.resolveGrants(grants)).toEqual([]);
    expect(principal.resolveGroupIds()).toEqual([]);
  });

  test("group permissions match by group id", () => {
    const principal = new Principal({
      id: 3,
      login: "sales",
      groups: [{ id: 5, name: "sales.group_user" }],
    });
    const grants: readonly Grant[] = [
      { operation: "r", model: "sale.order", group_id: 5 },
      { operation: "r", model: "res.partner", group_id: 9 },
    ];

    const resolved = principal.resolveGrants(grants);
    expect(resolved).toHaveLength(1);
    expect(resolved[0].model).toBe("sale.order");
    expect(resolved[0].group_id).toBe(5);
  });
});

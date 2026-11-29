import { describe, expect, test } from "bun:test";
import { GroupRegistry } from "../src/res-groups.ts";

describe("res-groups (W061)", () => {
  test("group implies child groups transitively", () => {
    const registry = new GroupRegistry();
    registry.defineGroup("base.group_user");
    registry.defineGroup("base.group_manager", ["base.group_user"]);
    registry.defineGroup("sale.group_admin", ["base.group_manager"]);

    const implied = registry.impliedGroups("sale.group_admin");
    expect(implied).toContain("base.group_user");
    expect(implied).toContain("base.group_manager");
    expect(implied).toHaveLength(2);
  });

  test("privilege row has operation string", () => {
    const registry = new GroupRegistry();
    registry.defineGroup("base.group_user");
    registry.addPrivilege({
      group: "base.group_user",
      model: "res.partner",
      operation: "read",
    });

    const privileges = registry.privilegesOf("base.group_user");
    expect(privileges).toHaveLength(1);
    expect(privileges[0].operation).toBe("read");
    expect(privileges[0].model).toBe("res.partner");
  });

  test("empty operation rejected", () => {
    const registry = new GroupRegistry();
    registry.defineGroup("g");
    expect(() =>
      registry.addPrivilege({ group: "g", model: "m", operation: "" }),
    ).toThrow("EMPTY_OPERATION");
  });

  test("duplicate group rejected", () => {
    const registry = new GroupRegistry();
    registry.defineGroup("g");
    expect(() => registry.defineGroup("g")).toThrow("GROUP_EXISTS");
  });

  test("implying unknown group rejected", () => {
    const registry = new GroupRegistry();
    expect(() => registry.defineGroup("g", ["ghost"])).toThrow(
      "IMPLIED_GROUP_NOT_FOUND",
    );
  });

  test("privilege on unknown group rejected", () => {
    const registry = new GroupRegistry();
    expect(() =>
      registry.addPrivilege({ group: "ghost", model: "m", operation: "read" }),
    ).toThrow("GROUP_NOT_FOUND");
  });

  test("effective privileges include implied groups", () => {
    const registry = new GroupRegistry();
    registry.defineGroup("user");
    registry.defineGroup("manager", ["user"]);
    registry.addPrivilege({
      group: "user",
      model: "res.partner",
      operation: "read",
    });
    registry.addPrivilege({
      group: "manager",
      model: "res.partner",
      operation: "write",
    });

    const effective = registry.effectivePrivileges("manager");
    expect(effective).toHaveLength(2);
    expect(effective.map((p) => p.operation)).toEqual(["read", "write"]);
  });

  test("user privilege check via membership", () => {
    const registry = new GroupRegistry();
    registry.defineGroup("user");
    registry.addPrivilege({
      group: "user",
      model: "res.partner",
      operation: "read",
    });
    registry.addUserToGroup("alice", "user");

    expect(registry.userHasPrivilege("alice", "res.partner", "read")).toBe(
      true,
    );
    expect(registry.userHasPrivilege("alice", "res.partner", "write")).toBe(
      false,
    );
    expect(registry.userHasPrivilege("bob", "res.partner", "read")).toBe(false);
  });

  test("user privilege via implied group", () => {
    const registry = new GroupRegistry();
    registry.defineGroup("user");
    registry.defineGroup("manager", ["user"]);
    registry.addPrivilege({
      group: "user",
      model: "res.partner",
      operation: "read",
    });
    registry.addUserToGroup("alice", "manager");

    expect(registry.userHasPrivilege("alice", "res.partner", "read")).toBe(
      true,
    );
  });

  test("user with no membership has no privileges", () => {
    const registry = new GroupRegistry();
    expect(registry.userHasPrivilege("ghost", "m", "read")).toBe(false);
  });
});

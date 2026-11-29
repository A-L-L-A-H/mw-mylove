import { describe, expect, test } from "bun:test";
import {
  UsersCompanyRegistry,
  UsersCompanyError,
} from "../src/res-users-company.ts";

describe("res-users-company (W062)", () => {
  test("user allowed companies subset validated", () => {
    const registry = new UsersCompanyRegistry();
    registry.registerCompany(1);
    registry.registerCompany(2);
    registry.registerCompany(3);

    const user = registry.createUser("alice", [1, 2], 1);
    expect(user.allowedCompanies).toEqual([1, 2]);
    expect(user.defaultCompany).toBe(1);

    expect(() => registry.validateCompanyAccess("alice", 1)).not.toThrow();
    expect(() => registry.validateCompanyAccess("alice", 2)).not.toThrow();
    expect(() => registry.validateCompanyAccess("alice", 3)).toThrow(
      UsersCompanyError,
    );
    expect(() => registry.validateCompanyAccess("alice", 3)).toThrow(
      "COMPANY_NOT_ALLOWED",
    );
  });

  test("first user bootstrap role separated from operator role", () => {
    const registry = new UsersCompanyRegistry();
    registry.registerCompany(1);

    const first = registry.createUser("root", [1], 1);
    const second = registry.createUser("operator1", [1], 1);

    expect(first.role).toBe("bootstrap");
    expect(second.role).toBe("operator");
  });

  test("unknown company in allowed list rejected", () => {
    const registry = new UsersCompanyRegistry();
    registry.registerCompany(1);
    expect(() => registry.createUser("bob", [1, 99])).toThrow(
      "UNKNOWN_COMPANY",
    );
  });

  test("default company must be in allowed companies", () => {
    const registry = new UsersCompanyRegistry();
    registry.registerCompany(1);
    registry.registerCompany(2);
    expect(() => registry.createUser("carol", [1], 2)).toThrow(
      "DEFAULT_COMPANY_NOT_ALLOWED",
    );
  });

  test("duplicate user rejected", () => {
    const registry = new UsersCompanyRegistry();
    registry.registerCompany(1);
    registry.createUser("alice", [1]);
    expect(() => registry.createUser("alice", [1])).toThrow("USER_EXISTS");
  });

  test("duplicate company rejected", () => {
    const registry = new UsersCompanyRegistry();
    registry.registerCompany(1);
    expect(() => registry.registerCompany(1)).toThrow("COMPANY_EXISTS");
  });

  test("requireUser unknown user throws", () => {
    const registry = new UsersCompanyRegistry();
    expect(() => registry.requireUser("ghost")).toThrow("USER_NOT_FOUND");
  });

  test("bootstrapUserOf returns first user", () => {
    const registry = new UsersCompanyRegistry();
    registry.registerCompany(1);
    registry.createUser("root", [1]);
    registry.createUser("op", [1]);

    expect(registry.bootstrapUserOf().login).toBe("root");
  });

  test("bootstrapUserOf without users throws", () => {
    const registry = new UsersCompanyRegistry();
    expect(() => registry.bootstrapUserOf()).toThrow("NO_BOOTSTRAP_USER");
  });

  test("listUsers returns all users", () => {
    const registry = new UsersCompanyRegistry();
    registry.registerCompany(1);
    registry.createUser("a", [1]);
    registry.createUser("b", [1]);
    expect(registry.listUsers()).toHaveLength(2);
  });
});

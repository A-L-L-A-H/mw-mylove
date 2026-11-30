import { describe, expect, test } from "bun:test";
import { ExternalIdRegistry } from "../src/ir-model-data.ts";
import {
  ExternalIdResolver,
  ResolverError,
} from "../src/external-id-resolver.ts";

describe("external-id-resolver (W058)", () => {
  test("resolver returns record for published external id", () => {
    const registry = new ExternalIdRegistry();
    const resolver = new ExternalIdResolver(registry);
    resolver.publish("base", "main_partner", "res.partner", 42);

    const record = resolver.resolve("base", "main_partner");
    expect(record.model).toBe("res.partner");
    expect(record.resId).toBe(42);
    expect(record.module).toBe("base");
    expect(record.name).toBe("main_partner");
  });

  test("rename alias maps to same res_id", () => {
    const registry = new ExternalIdRegistry();
    const resolver = new ExternalIdResolver(registry);
    resolver.publish("base", "old_name", "res.partner", 42);
    resolver.rename("base", "old_name", "new_name");

    const viaAlias = resolver.resolve("base", "old_name");
    expect(viaAlias.resId).toBe(42);
    expect(viaAlias.model).toBe("res.partner");
  });

  test("renamed canonical name resolves directly", () => {
    const registry = new ExternalIdRegistry();
    const resolver = new ExternalIdResolver(registry);
    resolver.publish("base", "old_name", "res.partner", 42);
    resolver.rename("base", "old_name", "new_name");

    const record = resolver.resolve("base", "new_name");
    expect(record.resId).toBe(42);
  });

  test("addAlias maps alias to target res_id", () => {
    const registry = new ExternalIdRegistry();
    const resolver = new ExternalIdResolver(registry);
    resolver.publish("base", "target", "res.country", 9);
    resolver.addAlias("base", "shortcut", "base", "target");

    expect(resolver.resolve("base", "shortcut").resId).toBe(9);
  });

  test("alias to unpublished target throws", () => {
    const registry = new ExternalIdRegistry();
    const resolver = new ExternalIdResolver(registry);
    expect(() => resolver.addAlias("base", "a", "base", "missing")).toThrow(
      "ALIAS_TARGET_NOT_FOUND",
    );
  });

  test("resolve unknown id throws RESOLVE_NOT_FOUND", () => {
    const registry = new ExternalIdRegistry();
    const resolver = new ExternalIdResolver(registry);
    expect(() => resolver.resolve("base", "nope")).toThrow(ResolverError);
    expect(() => resolver.resolve("base", "nope")).toThrow("RESOLVE_NOT_FOUND");
  });

  test("rename unpublished source throws", () => {
    const registry = new ExternalIdRegistry();
    const resolver = new ExternalIdResolver(registry);
    expect(() => resolver.rename("base", "ghost", "anything")).toThrow(
      "RENAME_SOURCE_NOT_FOUND",
    );
  });

  test("alias chain resolves through alias of alias", () => {
    const registry = new ExternalIdRegistry();
    const resolver = new ExternalIdResolver(registry);
    resolver.publish("base", "real", "res.users", 5);
    resolver.addAlias("base", "alias1", "base", "real");

    expect(resolver.resolve("base", "alias1").resId).toBe(5);
  });
});

import { describe, expect, test } from "bun:test";
import { createEnvironment } from "../src/env-api.ts";
import {
  resolveDefault,
  applyDefaults,
  createDefaultResolver,
  type DefaultValue,
} from "../src/defaults.ts";

describe("defaults (W045)", () => {
  test("literal default applied on create", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: false,
    });
    const def: DefaultValue<string> = { literal: "default-value" };

    const result = resolveDefault(env, def);

    expect(result).toBe("default-value");
  });

  test("context-derived default reads request context", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: { lang: "en_US", tz: "UTC" },
      sudo: false,
    });
    const def: DefaultValue<string> = { contextKey: "lang" };

    const result = resolveDefault(env, def);

    expect(result).toBe("en_US");
  });

  test("context key missing returns literal fallback", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: { tz: "UTC" },
      sudo: false,
    });
    const def: DefaultValue<string> = {
      contextKey: "lang",
      literal: "fallback",
    };

    const result = resolveDefault(env, def);

    expect(result).toBe("fallback");
  });

  test("compute function receives environment", () => {
    const env = createEnvironment({
      user: 42,
      company: 7,
      context: {},
      sudo: false,
    });
    const def: DefaultValue<number> = {
      compute: (e) => (e.user as number) * 2,
    };

    const result = resolveDefault(env, def);

    expect(result).toBe(84);
  });

  test("compute takes precedence over context and literal", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: { lang: "from-context" },
      sudo: false,
    });
    const def: DefaultValue<string> = {
      contextKey: "lang",
      literal: "literal",
      compute: () => "computed",
    };

    const result = resolveDefault(env, def);

    expect(result).toBe("computed");
  });

  test("applyDefaults fills missing fields with defaults", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: { defaultLang: "fr_FR" },
      sudo: false,
    });
    const data = { name: "test" };
    const defaults = {
      name: { literal: "default-name" },
      lang: { contextKey: "defaultLang" },
      active: { literal: true },
    };

    const result = applyDefaults(env, data, defaults);

    expect(result.name).toBe("test"); // provided, not overwritten
    expect(result.lang).toBe("fr_FR"); // from context
    expect(result.active).toBe(true); // literal default
  });

  test("applyDefaults preserves existing values", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: false,
    });
    const data = { name: "provided", count: 5 };
    const defaults = {
      name: { literal: "default" },
      count: { literal: 10 },
      extra: { literal: "extra" },
    };

    const result = applyDefaults(env, data, defaults);

    expect(result.name).toBe("provided");
    expect(result.count).toBe(5);
    expect(result.extra).toBe("extra");
  });

  test("resolveDefault returns undefined for no default", () => {
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: {},
      sudo: false,
    });

    const result = resolveDefault(env, undefined);

    expect(result).toBeUndefined();
  });

  test("createDefaultResolver returns function that applies defaults", () => {
    const defaults = {
      name: { literal: "default" },
      lang: { contextKey: "lang" },
    };
    const resolver = createDefaultResolver(defaults);
    const env = createEnvironment({
      user: 1,
      company: 1,
      context: { lang: "en_US" },
      sudo: false,
    });

    const result = resolver(env);

    expect(result.name).toBe("default");
    expect(result.lang).toBe("en_US");
  });
});

import { describe, expect, test } from "bun:test";
import { CountryRegistry, LanguageRegistry } from "../src/res-lang-country.ts";

describe("LanguageRegistry", () => {
  test("stores code and timezone", () => {
    const registry = new LanguageRegistry();
    const row = registry.register({
      code: "id_ID",
      name: "Indonesian",
      timeZone: "Asia/Jakarta",
    });
    expect(row.code).toBe("id_ID");
    expect(row.timeZone).toBe("Asia/Jakarta");
    expect(registry.get("id_ID")).toBe(row);
  });

  test("accepts bare language code", () => {
    const registry = new LanguageRegistry();
    registry.register({ code: "en", name: "English", timeZone: "UTC" });
    expect(registry.get("en").timeZone).toBe("UTC");
  });

  test("rejects malformed code", () => {
    const registry = new LanguageRegistry();
    expect(() =>
      registry.register({ code: "xx!YY", name: "Bad", timeZone: "UTC" }),
    ).toThrow("LANG_CODE_INVALID");
  });

  test("requires timezone", () => {
    const registry = new LanguageRegistry();
    expect(() =>
      registry.register({ code: "en", name: "English", timeZone: "" }),
    ).toThrow("TIMEZONE_REQUIRED");
  });

  test("rejects duplicate language", () => {
    const registry = new LanguageRegistry();
    registry.register({ code: "en", name: "English", timeZone: "UTC" });
    expect(() =>
      registry.register({ code: "en", name: "English", timeZone: "UTC" }),
    ).toThrow("LANGUAGE_EXISTS");
  });

  test("unknown language throws", () => {
    const registry = new LanguageRegistry();
    expect(() => registry.get("fr")).toThrow("LANGUAGE_NOT_FOUND");
  });
});

describe("CountryRegistry", () => {
  test("state references country", () => {
    const registry = new CountryRegistry();
    registry.registerCountry({ code: "ID", name: "Indonesia" });
    const state = registry.registerState({
      code: "ID-JK",
      name: "Jakarta",
      countryCode: "ID",
    });
    expect(state.countryCode).toBe("ID");
    expect(registry.statesOf("ID")).toEqual([state]);
  });

  test("rejects malformed country code", () => {
    const registry = new CountryRegistry();
    expect(() =>
      registry.registerCountry({ code: "idd", name: "Bad" }),
    ).toThrow("COUNTRY_CODE_INVALID");
  });

  test("state on unknown country throws", () => {
    const registry = new CountryRegistry();
    expect(() =>
      registry.registerState({ code: "XX-1", name: "X", countryCode: "ZZ" }),
    ).toThrow("COUNTRY_NOT_FOUND");
  });

  test("rejects duplicate state", () => {
    const registry = new CountryRegistry();
    registry.registerCountry({ code: "ID", name: "Indonesia" });
    const state = { code: "ID-JK", name: "Jakarta", countryCode: "ID" };
    registry.registerState(state);
    expect(() => registry.registerState({ ...state })).toThrow("STATE_EXISTS");
  });

  test("unknown country throws on statesOf", () => {
    const registry = new CountryRegistry();
    expect(() => registry.statesOf("ZZ")).toThrow("COUNTRY_NOT_FOUND");
  });
});

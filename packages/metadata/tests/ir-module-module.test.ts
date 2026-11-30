import { describe, expect, test } from "bun:test";
import {
  ModuleCatalog,
  ModuleCatalogError,
  type ModuleRow,
} from "../src/ir-module-module.ts";

const row = (overrides: Partial<ModuleRow> & { name: string }): ModuleRow => ({
  state: "installable",
  version: "1.0.0",
  dependencies: [],
  excludes: [],
  ...overrides,
});

describe("ir-module-module (W059)", () => {
  test("module row records state, version, checksum", () => {
    const catalog = new ModuleCatalog();
    catalog.register({
      name: "sale",
      state: "installed",
      version: "17.0.1.2",
      checksum: "abc123",
      dependencies: ["base"],
      excludes: [],
    });

    const mod = catalog.get("sale");
    expect(mod).toBeDefined();
    expect(mod!.state).toBe("installed");
    expect(mod!.version).toBe("17.0.1.2");
    expect(mod!.checksum).toBe("abc123");
  });

  test("unavailable state blocks install", () => {
    const catalog = new ModuleCatalog();
    catalog.register(row({ name: "broken", state: "unavailable" }));

    expect(catalog.canInstall("broken")).toBe(false);
    expect(() => catalog.assertInstallable("broken")).toThrow(
      ModuleCatalogError,
    );
    expect(() => catalog.assertInstallable("broken")).toThrow(
      "INSTALL_BLOCKED",
    );
  });

  test("installable state allows install", () => {
    const catalog = new ModuleCatalog();
    catalog.register(row({ name: "simple" }));
    expect(catalog.canInstall("simple")).toBe(true);
    expect(() => catalog.assertInstallable("simple")).not.toThrow();
  });

  test("missing dependency blocks install", () => {
    const catalog = new ModuleCatalog();
    catalog.register(row({ name: "child", dependencies: ["ghost"] }));
    expect(catalog.canInstall("child")).toBe(false);
  });

  test("unavailable dependency blocks install", () => {
    const catalog = new ModuleCatalog();
    catalog.register(row({ name: "dep", state: "unavailable" }));
    catalog.register(row({ name: "child", dependencies: ["dep"] }));
    expect(catalog.canInstall("child")).toBe(false);
  });

  test("satisfied dependency allows install", () => {
    const catalog = new ModuleCatalog();
    catalog.register(row({ name: "base", state: "installed" }));
    catalog.register(row({ name: "child", dependencies: ["base"] }));
    expect(catalog.canInstall("child")).toBe(true);
  });

  test("installed excluded module blocks install", () => {
    const catalog = new ModuleCatalog();
    catalog.register(row({ name: "rival", state: "installed" }));
    catalog.register(row({ name: "child", excludes: ["rival"] }));
    expect(catalog.canInstall("child")).toBe(false);
  });

  test("duplicate module registration throws", () => {
    const catalog = new ModuleCatalog();
    catalog.register(row({ name: "dup" }));
    expect(() => catalog.register(row({ name: "dup" }))).toThrow(
      "MODULE_EXISTS",
    );
  });

  test("setState updates module state", () => {
    const catalog = new ModuleCatalog();
    catalog.register(row({ name: "mod", state: "uninstalled" }));
    catalog.setState("mod", "installed");
    expect(catalog.get("mod")!.state).toBe("installed");
  });

  test("setState on unknown module throws", () => {
    const catalog = new ModuleCatalog();
    expect(() => catalog.setState("ghost", "installed")).toThrow(
      "MODULE_NOT_FOUND",
    );
  });

  test("listInstalled filters installed modules", () => {
    const catalog = new ModuleCatalog();
    catalog.register(row({ name: "a", state: "installed" }));
    catalog.register(row({ name: "b", state: "uninstalled" }));
    expect(catalog.listInstalled().map((m) => m.name)).toEqual(["a"]);
  });

  test("listAll returns all modules", () => {
    const catalog = new ModuleCatalog();
    catalog.register(row({ name: "a" }));
    catalog.register(row({ name: "b" }));
    expect(catalog.listAll()).toHaveLength(2);
  });
});

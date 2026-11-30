import { describe, expect, test } from "bun:test";
import { WidgetRegistry } from "../src/widget-registry.ts";

describe("W5.9 widget registry", () => {
  test("registry maps field type to widget and declares props and runtime version", () => {
    const registry = new WidgetRegistry();
    registry.register({
      name: "many2one_autocomplete",
      fieldTypes: ["many2one"],
      props: ["value", "onChange", "relation"],
      runtimeVersion: "1.0.0",
    });

    const resolved = registry.resolveForFieldType("many2one");
    expect(resolved).toBeDefined();
    expect(resolved?.name).toBe("many2one_autocomplete");
    expect(resolved?.props).toEqual(["value", "onChange", "relation"]);
    expect(resolved?.runtimeVersion).toBe("1.0.0");
  });
});

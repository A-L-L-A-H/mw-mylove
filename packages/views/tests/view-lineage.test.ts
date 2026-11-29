import { describe, expect, test } from "bun:test";
import type { ViewDescriptor } from "../src/view-descriptor-parser.ts";
import { ViewLineageStore } from "../src/view-lineage.ts";

const generatedDescriptor: ViewDescriptor = {
  viewType: "list",
  model: "res.partner",
  root: {
    tag: "list",
    attrs: { string: "res.partner" },
    children: [{ tag: "field", attrs: { name: "name" }, children: [] }],
  },
};

const customDescriptor: ViewDescriptor = {
  viewType: "list",
  model: "res.partner",
  root: {
    tag: "list",
    attrs: { string: "Custom Partners" },
    children: [
      { tag: "field", attrs: { name: "name" }, children: [] },
      { tag: "field", attrs: { name: "email" }, children: [] },
    ],
  },
};

describe("W5.4 view lineage", () => {
  test("generated row stores generator_version and source_model_hash", () => {
    const store = new ViewLineageStore();
    const saved = store.saveGenerated({
      id: "res.partner.list.auto",
      model: "res.partner",
      viewType: "list",
      descriptor: generatedDescriptor,
      generator_version: "1.0.0",
      source_model_hash: "sha256:abc123",
    });

    expect(saved.origin).toBe("generated");
    expect(saved.generator_version).toBe("1.0.0");
    expect(saved.source_model_hash).toBe("sha256:abc123");
    expect(store.get("res.partner.list.auto")).toEqual(saved);
  });

  test("custom override preserved on regenerate", () => {
    const store = new ViewLineageStore();
    store.saveGenerated({
      id: "res.partner.list.auto",
      model: "res.partner",
      viewType: "list",
      descriptor: generatedDescriptor,
      generator_version: "1.0.0",
      source_model_hash: "sha256:abc123",
    });

    store.saveCustomOverride("res.partner.list.auto", customDescriptor);

    const afterRegenerate = store.saveGenerated({
      id: "res.partner.list.auto",
      model: "res.partner",
      viewType: "list",
      descriptor: generatedDescriptor,
      generator_version: "2.0.0",
      source_model_hash: "sha256:def456",
    });

    expect(afterRegenerate.origin).toBe("custom");
    expect(afterRegenerate.descriptor).toEqual(customDescriptor);
    expect(afterRegenerate.generator_version).toBe("1.0.0");
  });
});

import { describe, expect, test } from "bun:test";
import { buildRegistryIdentity } from "../src/registry-generation.ts";

const BASE_INPUT = {
  database_id: "erp_acme",
  runtime_build_id: "build-42",
  schema_revision: 3,
  installed_addon_set_hash: "addon-set-abc",
  addon_code_digest: "code-digest-123",
  metadata_generation: 9,
};

describe("registry generation identity", () => {
  test("identity contains six blueprint components", () => {
    const identity = buildRegistryIdentity(BASE_INPUT);
    expect(identity.components).toHaveLength(6);
    expect(identity.components).toEqual([
      "erp_acme",
      "build-42",
      "3",
      "addon-set-abc",
      "code-digest-123",
      "9",
    ]);
    expect(identity.digest).toMatch(/^[0-9a-f]{64}$/);
  });

  test("hash changes when addon_code_digest changes", () => {
    const first = buildRegistryIdentity(BASE_INPUT);
    const second = buildRegistryIdentity({
      ...BASE_INPUT,
      addon_code_digest: "code-digest-456",
    });
    expect(second.digest).not.toBe(first.digest);
  });
});
